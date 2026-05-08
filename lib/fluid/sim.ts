// 2D Stam-style fluid simulation in WebGL2.
// Velocity and density fields live on a fixed sim-resolution grid (e.g. 256).
// Display canvas can be any size; sampling is bilinear-interpolated.

import {
  VS_FULLSCREEN,
  FS_CLEAR,
  FS_SPLAT_VELOCITY,
  FS_SPLAT_DENSITY,
  FS_ADVECT,
  FS_DIVERGENCE,
  FS_PRESSURE,
  FS_GRADIENT_SUBTRACT,
  FS_DISPLAY,
} from "./shaders";

type FBO = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSize: [number, number];
};

type DoubleFBO = {
  read: FBO;
  write: FBO;
  swap: () => void;
  width: number;
  height: number;
  texelSize: [number, number];
};

export type FluidSimOptions = {
  /** Sim grid size on the long axis. Width derives from canvas aspect. */
  simResolution?: number;
  /** Number of Jacobi iterations for pressure solve per frame. */
  pressureIterations?: number;
  /** Per-frame velocity dissipation multiplier (1 = no decay). */
  velocityDissipation?: number;
  /** Per-frame density dissipation multiplier (1 = no decay). */
  densityDissipation?: number;
  /** Splat radius in normalized [0,1] (fraction of canvas). */
  splatRadius?: number;
  /** Splat strength multiplier for velocity. */
  velocityStrength?: number;
  /** Splat strength for density per pointer event. */
  densityStrength?: number;
  /** Paper color RGB 0..1. */
  paperColor?: [number, number, number];
  /** Ink color RGB 0..1. */
  inkColor?: [number, number, number];
  /** Subtle grain amount on display (0..0.05 typical). */
  grain?: number;
};

const DEFAULTS: Required<FluidSimOptions> = {
  simResolution: 256,
  pressureIterations: 20,
  velocityDissipation: 0.985,
  densityDissipation: 0.992,
  splatRadius: 0.0025,
  velocityStrength: 6000,
  densityStrength: 0.6,
  paperColor: [0.91, 0.878, 0.816], // paper-warm
  inkColor: [0.031, 0.031, 0.047], // ink-sumi
  grain: 0.012,
};

export class FluidSim {
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGL2RenderingContext;
  private opts: Required<FluidSimOptions>;

  private velocity!: DoubleFBO;
  private density!: DoubleFBO;
  private divergence!: FBO;
  private pressure!: DoubleFBO;

  private quadVao!: WebGLVertexArrayObject;
  private programs!: {
    clear: WebGLProgram;
    splatVelocity: WebGLProgram;
    splatDensity: WebGLProgram;
    advect: WebGLProgram;
    divergence: WebGLProgram;
    pressure: WebGLProgram;
    gradientSubtract: WebGLProgram;
    display: WebGLProgram;
  };

  private simWidth = 0;
  private simHeight = 0;
  private aspect = 1;
  private disposed = false;
  private ready = false;

  // Pointer state
  private pointers = new Map<
    number,
    { x: number; y: number; dx: number; dy: number; down: boolean }
  >();

  static isSupported(canvas: HTMLCanvasElement): boolean {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return false;
    if (!gl.getExtension("EXT_color_buffer_float")) return false;
    return true;
  }

  constructor(canvas: HTMLCanvasElement, options: FluidSimOptions = {}) {
    this.canvas = canvas;
    this.opts = { ...DEFAULTS, ...options };

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error("WebGL2 not supported");
    this.gl = gl;

    if (!gl.getExtension("EXT_color_buffer_float")) {
      throw new Error("EXT_color_buffer_float not supported");
    }
    // Linear filtering for half-float textures (used in advection)
    gl.getExtension("OES_texture_float_linear");

    this.compilePrograms();
    this.createQuad();
    this.resize();
  }

  // --- Public API -----------------------------------------------------------

  resize() {
    const { canvas } = this;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw <= 0 || ch <= 0) {
      // Canvas not yet laid out — defer until ResizeObserver fires.
      this.ready = false;
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(cw * dpr);
    const h = Math.floor(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    this.aspect = canvas.width / canvas.height;

    const long = this.opts.simResolution;
    if (this.aspect >= 1) {
      this.simWidth = long;
      this.simHeight = Math.max(1, Math.floor(long / this.aspect));
    } else {
      this.simHeight = long;
      this.simWidth = Math.max(1, Math.floor(long * this.aspect));
    }
    this.allocateBuffers();
    this.ready = true;
  }

  isReady() {
    return this.ready;
  }

  /** Splat a static ink blob at normalized (nx, ny). Useful as a canary on init. */
  splatStatic(nx: number, ny: number) {
    if (!this.ready) return;
    this.applySplat(nx, ny, 0, 0);
  }

  /** Read back density at normalized (nx, ny). 0..N. Slow — use only for debug. */
  sampleDensity(nx: number, ny: number): number {
    const gl = this.gl;
    const px = Math.floor(nx * this.simWidth);
    const py = Math.floor(ny * this.simHeight);
    const out = new Float32Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.density.read.fbo);
    gl.readPixels(px, py, 1, 1, gl.RGBA, gl.FLOAT, out);
    return out[0];
  }

  get dimensions() {
    return {
      canvasW: this.canvas.width,
      canvasH: this.canvas.height,
      simW: this.simWidth,
      simH: this.simHeight,
    };
  }

  splatPointer(id: number, clientX: number, clientY: number, down: boolean) {
    if (!this.ready) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (clientX - rect.left) / rect.width;
    const ny = 1 - (clientY - rect.top) / rect.height;
    const prev = this.pointers.get(id);
    if (!prev || !prev.down) {
      this.pointers.set(id, { x: nx, y: ny, dx: 0, dy: 0, down });
      // Tap: small velocity poke
      if (down) this.applySplat(nx, ny, 0, 0);
      return;
    }
    const dx = (nx - prev.x) * this.opts.velocityStrength;
    const dy = (ny - prev.y) * this.opts.velocityStrength;
    this.pointers.set(id, { x: nx, y: ny, dx, dy, down });
    if (down) this.applySplat(nx, ny, dx, dy);
  }

  endPointer(id: number) {
    const p = this.pointers.get(id);
    if (p) p.down = false;
  }

  step(dt: number) {
    if (!this.ready) return;
    const gl = this.gl;
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.quadVao);

    // 1. Advect velocity
    this.runProgram(this.programs.advect, this.velocity.write, () => {
      const p = this.programs.advect;
      gl.uniform1i(gl.getUniformLocation(p, "u_velocity"), this.bindTex(0, this.velocity.read.texture));
      gl.uniform1i(gl.getUniformLocation(p, "u_source"), this.bindTex(1, this.velocity.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_texelVelocity"), this.velocity.texelSize[0], this.velocity.texelSize[1]);
      gl.uniform2f(gl.getUniformLocation(p, "u_texelSource"), this.velocity.texelSize[0], this.velocity.texelSize[1]);
      gl.uniform1f(gl.getUniformLocation(p, "u_dt"), dt);
      gl.uniform1f(gl.getUniformLocation(p, "u_dissipation"), this.opts.velocityDissipation);
    });
    this.velocity.swap();

    // 2. Divergence
    this.runProgram(this.programs.divergence, this.divergence, () => {
      const p = this.programs.divergence;
      gl.uniform1i(gl.getUniformLocation(p, "u_velocity"), this.bindTex(0, this.velocity.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_texel"), this.velocity.texelSize[0], this.velocity.texelSize[1]);
    });

    // 3. Clear pressure
    this.runProgram(this.programs.clear, this.pressure.write, () => {
      gl.uniform1f(gl.getUniformLocation(this.programs.clear, "u_value"), 0);
    });
    this.pressure.swap();

    // 4. Pressure (Jacobi)
    for (let i = 0; i < this.opts.pressureIterations; i++) {
      this.runProgram(this.programs.pressure, this.pressure.write, () => {
        const p = this.programs.pressure;
        gl.uniform1i(gl.getUniformLocation(p, "u_pressure"), this.bindTex(0, this.pressure.read.texture));
        gl.uniform1i(gl.getUniformLocation(p, "u_divergence"), this.bindTex(1, this.divergence.texture));
        gl.uniform2f(gl.getUniformLocation(p, "u_texel"), this.pressure.texelSize[0], this.pressure.texelSize[1]);
      });
      this.pressure.swap();
    }

    // 5. Gradient subtract
    this.runProgram(this.programs.gradientSubtract, this.velocity.write, () => {
      const p = this.programs.gradientSubtract;
      gl.uniform1i(gl.getUniformLocation(p, "u_pressure"), this.bindTex(0, this.pressure.read.texture));
      gl.uniform1i(gl.getUniformLocation(p, "u_velocity"), this.bindTex(1, this.velocity.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_texel"), this.velocity.texelSize[0], this.velocity.texelSize[1]);
    });
    this.velocity.swap();

    // 6. Advect density
    this.runProgram(this.programs.advect, this.density.write, () => {
      const p = this.programs.advect;
      gl.uniform1i(gl.getUniformLocation(p, "u_velocity"), this.bindTex(0, this.velocity.read.texture));
      gl.uniform1i(gl.getUniformLocation(p, "u_source"), this.bindTex(1, this.density.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_texelVelocity"), this.velocity.texelSize[0], this.velocity.texelSize[1]);
      gl.uniform2f(gl.getUniformLocation(p, "u_texelSource"), this.density.texelSize[0], this.density.texelSize[1]);
      gl.uniform1f(gl.getUniformLocation(p, "u_dt"), dt);
      gl.uniform1f(gl.getUniformLocation(p, "u_dissipation"), this.opts.densityDissipation);
    });
    this.density.swap();
  }

  render() {
    if (!this.ready) return;
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.programs.display);
    gl.uniform1i(gl.getUniformLocation(this.programs.display, "u_density"), this.bindTex(0, this.density.read.texture));
    gl.uniform3f(gl.getUniformLocation(this.programs.display, "u_paperColor"), ...this.opts.paperColor);
    gl.uniform3f(gl.getUniformLocation(this.programs.display, "u_inkColor"), ...this.opts.inkColor);
    gl.uniform1f(gl.getUniformLocation(this.programs.display, "u_grain"), this.opts.grain);
    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  setColors(paper: [number, number, number], ink: [number, number, number]) {
    this.opts.paperColor = paper;
    this.opts.inkColor = ink;
  }

  setOptions(partial: Partial<FluidSimOptions>) {
    this.opts = { ...this.opts, ...partial };
  }

  /** Reset density and velocity fields to zero. */
  clear() {
    if (!this.ready) return;
    const gl = this.gl;
    gl.bindVertexArray(this.quadVao);
    [this.density, this.velocity].forEach((field) => {
      this.runProgram(this.programs.clear, field.write, () => {
        gl.uniform1f(gl.getUniformLocation(this.programs.clear, "u_value"), 0);
      });
      field.swap();
      this.runProgram(this.programs.clear, field.write, () => {
        gl.uniform1f(gl.getUniformLocation(this.programs.clear, "u_value"), 0);
      });
      field.swap();
    });
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    [this.velocity, this.density, this.pressure].forEach((d) => {
      gl.deleteTexture(d.read.texture);
      gl.deleteTexture(d.write.texture);
      gl.deleteFramebuffer(d.read.fbo);
      gl.deleteFramebuffer(d.write.fbo);
    });
    gl.deleteTexture(this.divergence.texture);
    gl.deleteFramebuffer(this.divergence.fbo);
    Object.values(this.programs).forEach((p) => gl.deleteProgram(p));
    gl.deleteVertexArray(this.quadVao);
  }

  // --- Internals ------------------------------------------------------------

  private applySplat(nx: number, ny: number, dx: number, dy: number) {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.quadVao);

    // Velocity splat
    this.runProgram(this.programs.splatVelocity, this.velocity.write, () => {
      const p = this.programs.splatVelocity;
      gl.uniform1i(gl.getUniformLocation(p, "u_target"), this.bindTex(0, this.velocity.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_point"), nx, ny);
      gl.uniform2f(gl.getUniformLocation(p, "u_value"), dx, dy);
      gl.uniform1f(gl.getUniformLocation(p, "u_radius"), this.opts.splatRadius);
      gl.uniform1f(gl.getUniformLocation(p, "u_aspect"), this.aspect);
    });
    this.velocity.swap();

    // Density splat
    this.runProgram(this.programs.splatDensity, this.density.write, () => {
      const p = this.programs.splatDensity;
      gl.uniform1i(gl.getUniformLocation(p, "u_target"), this.bindTex(0, this.density.read.texture));
      gl.uniform2f(gl.getUniformLocation(p, "u_point"), nx, ny);
      gl.uniform1f(gl.getUniformLocation(p, "u_value"), this.opts.densityStrength);
      gl.uniform1f(gl.getUniformLocation(p, "u_radius"), this.opts.splatRadius);
      gl.uniform1f(gl.getUniformLocation(p, "u_aspect"), this.aspect);
    });
    this.density.swap();
  }

  private bindTex(unit: number, texture: WebGLTexture) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    return unit;
  }

  private runProgram(program: WebGLProgram, target: FBO, setUniforms: () => void) {
    const gl = this.gl;
    gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.width, target.height);
    setUniforms();
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  private createQuad() {
    const gl = this.gl;
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    // two triangles covering NDC
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.quadVao = vao;
  }

  private compilePrograms() {
    const gl = this.gl;
    const make = (fs: string) => makeProgram(gl, VS_FULLSCREEN, fs);
    this.programs = {
      clear: make(FS_CLEAR),
      splatVelocity: make(FS_SPLAT_VELOCITY),
      splatDensity: make(FS_SPLAT_DENSITY),
      advect: make(FS_ADVECT),
      divergence: make(FS_DIVERGENCE),
      pressure: make(FS_PRESSURE),
      gradientSubtract: make(FS_GRADIENT_SUBTRACT),
      display: make(FS_DISPLAY),
    };
  }

  private allocateBuffers() {
    const gl = this.gl;
    // dispose old
    if (this.velocity) {
      [this.velocity, this.density, this.pressure].forEach((d) => {
        gl.deleteTexture(d.read.texture);
        gl.deleteTexture(d.write.texture);
        gl.deleteFramebuffer(d.read.fbo);
        gl.deleteFramebuffer(d.write.fbo);
      });
      gl.deleteTexture(this.divergence.texture);
      gl.deleteFramebuffer(this.divergence.fbo);
    }
    // LINEAR for textures that need bilinear filtering (advection, display);
    // NEAREST for fields that don't gain anything from interpolation.
    this.velocity = createDoubleFBO(gl, this.simWidth, this.simHeight, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR);
    this.density = createDoubleFBO(gl, this.simWidth, this.simHeight, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR);
    this.divergence = createFBO(gl, this.simWidth, this.simHeight, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST);
    this.pressure = createDoubleFBO(gl, this.simWidth, this.simHeight, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.NEAREST);
  }
}

// --- helpers ----------------------------------------------------------------

function makeShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile failed: ${log}\n${source}`);
  }
  return sh;
}

function makeProgram(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const program = gl.createProgram()!;
  const v = makeShader(gl, gl.VERTEX_SHADER, vs);
  const f = makeShader(gl, gl.FRAGMENT_SHADER, fs);
  gl.attachShader(program, v);
  gl.attachShader(program, f);
  gl.bindAttribLocation(program, 0, "a_position");
  gl.linkProgram(program);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Program link failed: ${log}`);
  }
  return program;
}

function createFBO(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number,
): FBO {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);

  return { texture, fbo, width: w, height: h, texelSize: [1 / w, 1 / h] };
}

function createDoubleFBO(
  gl: WebGL2RenderingContext,
  w: number,
  h: number,
  internalFormat: number,
  format: number,
  type: number,
  filter: number,
): DoubleFBO {
  let read = createFBO(gl, w, h, internalFormat, format, type, filter);
  let write = createFBO(gl, w, h, internalFormat, format, type, filter);
  return {
    width: w,
    height: h,
    texelSize: [1 / w, 1 / h],
    get read() {
      return read;
    },
    get write() {
      return write;
    },
    swap() {
      const t = read;
      read = write;
      write = t;
    },
  } as DoubleFBO;
}
