import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const WORKSHOP_FPS = 30;
const SECONDS = 24;
export const WORKSHOP_DURATION_FRAMES = WORKSHOP_FPS * SECONDS;
export const WORKSHOP_WIDTH = 1920;
export const WORKSHOP_HEIGHT = 1080;

const INK = "#0A0A0C";
const PAPER_WARM = "#E8E0D0";
const PAPER_SOFT = "#C8BFA8";

const FONT_DISPLAY =
  "ui-serif, 'Source Serif 4', Georgia, 'Times New Roman', serif";
const FONT_MONO = "ui-monospace, 'JetBrains Mono', 'SF Mono', Menlo, monospace";

type Step = {
  src: string;
  index: string;
  title: string;
  caption: string;
  imageObjectPosition?: string;
};

const STEPS: Step[] = [
  {
    src: "images/workshop/establishing.png",
    index: "01",
    title: "The barn",
    caption:
      "A converted dairy barn on family land. Late afternoon light through steel-frame windows.",
  },
  {
    src: "images/workshop/ebonite.png",
    index: "02",
    title: "The lathe",
    caption:
      "Ebonite is turned slim and tapered — around 12mm in diameter, 135mm long.",
  },
  {
    src: "images/workshop/coating.png",
    index: "03",
    title: "The lacquer",
    caption:
      "Five coats of urushi over ninety days. Each layer cures hanging in the cabinet.",
  },
  {
    src: "images/workshop/nib-loupe.png",
    index: "04",
    title: "The nib",
    caption:
      "Each 14k nib is hand-polished and ground in F, M, B, or stub. Tined to your hand.",
  },
];

/**
 * Returns the [start, end] frame range for a step, plus precomputed timing
 * landmarks within that range.
 */
const stepRange = (i: number) => {
  const sceneFrames = WORKSHOP_DURATION_FRAMES / STEPS.length; // 180 at 24s/4
  const start = Math.round(i * sceneFrames);
  const end = Math.round((i + 1) * sceneFrames);
  return { start, end, length: end - start };
};

const Scene: React.FC<{ step: Step; index: number }> = ({ step, index }) => {
  const frame = useCurrentFrame();
  const { start, end, length } = stepRange(index);

  const local = frame - start;
  if (local < 0 || local > length) return null;

  // Crossfade window (~30 frames of fade in / out)
  const fadeIn = 24;
  const fadeOut = 24;

  const opacity = interpolate(
    local,
    [0, fadeIn, length - fadeOut, length],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Subtle Ken Burns: scale 1 -> 1.06 across the scene
  const scale = interpolate(local, [0, length], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(local, [0, length], [0, -1.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Text slides in slightly later than image
  const textOpacity = interpolate(
    local,
    [fadeIn, fadeIn + 18, length - fadeOut, length],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const textY = interpolate(
    local,
    [fadeIn, fadeIn + 24],
    [16, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill style={{ opacity }}>
      <Img
        src={staticFile(step.src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: step.imageObjectPosition ?? "center",
          transform: `scale(${scale}) translateY(${ty}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,10,12,0.05) 0%, transparent 35%, rgba(10,10,12,0.4) 75%, rgba(10,10,12,0.85) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          bottom: 80,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          color: PAPER_WARM,
          maxWidth: 800,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: `${PAPER_SOFT}b0`,
            marginBottom: 18,
          }}
        >
          {step.index} · {step.title}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 42,
            lineHeight: 1.25,
            fontWeight: 300,
          }}
        >
          {step.caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const WorkshopFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: INK }}>
      {STEPS.map((step, i) => (
        <Scene key={step.src} step={step} index={i} />
      ))}
    </AbsoluteFill>
  );
};
