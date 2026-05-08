// WebGL2 / GLSL ES 3.00 shaders for a Stam-style 2D fluid simulation.
// Pipeline: splat -> advect velocity -> divergence -> pressure (Jacobi) ->
// gradient-subtract -> advect density -> display.

export const VS_FULLSCREEN = /* glsl */ `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const FS_CLEAR = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_value;
out vec4 fragColor;
void main() {
  fragColor = vec4(u_value);
}
`;

export const FS_SPLAT_VELOCITY = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_target;
uniform vec2 u_point;
uniform vec2 u_value;
uniform float u_radius;
uniform float u_aspect;
out vec4 fragColor;
void main() {
  vec2 p = v_uv - u_point;
  p.x *= u_aspect;
  float falloff = exp(-dot(p, p) / u_radius);
  vec2 base = texture(u_target, v_uv).xy;
  fragColor = vec4(base + u_value * falloff, 0.0, 1.0);
}
`;

export const FS_SPLAT_DENSITY = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_target;
uniform vec2 u_point;
uniform float u_value;
uniform float u_radius;
uniform float u_aspect;
out vec4 fragColor;
void main() {
  vec2 p = v_uv - u_point;
  p.x *= u_aspect;
  float falloff = exp(-dot(p, p) / u_radius);
  float base = texture(u_target, v_uv).x;
  fragColor = vec4(base + u_value * falloff, 0.0, 0.0, 1.0);
}
`;

export const FS_ADVECT = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_velocity;
uniform sampler2D u_source;
uniform vec2 u_texelVelocity;
uniform vec2 u_texelSource;
uniform float u_dt;
uniform float u_dissipation;
out vec4 fragColor;
void main() {
  vec2 vel = texture(u_velocity, v_uv).xy;
  vec2 coord = v_uv - u_dt * vel * u_texelVelocity;
  fragColor = u_dissipation * texture(u_source, coord);
}
`;

export const FS_DIVERGENCE = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_velocity;
uniform vec2 u_texel;
out vec4 fragColor;
void main() {
  float L = texture(u_velocity, v_uv - vec2(u_texel.x, 0.0)).x;
  float R = texture(u_velocity, v_uv + vec2(u_texel.x, 0.0)).x;
  float B = texture(u_velocity, v_uv - vec2(0.0, u_texel.y)).y;
  float T = texture(u_velocity, v_uv + vec2(0.0, u_texel.y)).y;
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

export const FS_PRESSURE = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_pressure;
uniform sampler2D u_divergence;
uniform vec2 u_texel;
out vec4 fragColor;
void main() {
  float L = texture(u_pressure, v_uv - vec2(u_texel.x, 0.0)).x;
  float R = texture(u_pressure, v_uv + vec2(u_texel.x, 0.0)).x;
  float B = texture(u_pressure, v_uv - vec2(0.0, u_texel.y)).x;
  float T = texture(u_pressure, v_uv + vec2(0.0, u_texel.y)).x;
  float divergence = texture(u_divergence, v_uv).x;
  fragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}
`;

export const FS_GRADIENT_SUBTRACT = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_pressure;
uniform sampler2D u_velocity;
uniform vec2 u_texel;
out vec4 fragColor;
void main() {
  float L = texture(u_pressure, v_uv - vec2(u_texel.x, 0.0)).x;
  float R = texture(u_pressure, v_uv + vec2(u_texel.x, 0.0)).x;
  float B = texture(u_pressure, v_uv - vec2(0.0, u_texel.y)).x;
  float T = texture(u_pressure, v_uv + vec2(0.0, u_texel.y)).x;
  vec2 vel = texture(u_velocity, v_uv).xy;
  vel -= vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

// Renders accumulated density as ink staining on paper.
// density is a scalar 0..N stored in R; we mix paper -> ink based on
// saturated density.
export const FS_DISPLAY = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_density;
uniform vec3 u_paperColor;
uniform vec3 u_inkColor;
uniform float u_grain;
out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float d = texture(u_density, v_uv).x;
  float a = clamp(d, 0.0, 1.0);
  vec3 col = mix(u_paperColor, u_inkColor, a);
  // Subtle paper grain
  float n = (hash(v_uv * 1024.0) - 0.5) * u_grain;
  col += n;
  fragColor = vec4(col, 1.0);
}
`;
