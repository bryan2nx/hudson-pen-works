import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const WORKSHOP_MOBILE_FPS = 30;
const SECONDS = 24;
export const WORKSHOP_MOBILE_DURATION_FRAMES = WORKSHOP_MOBILE_FPS * SECONDS;
export const WORKSHOP_MOBILE_WIDTH = 1080;
export const WORKSHOP_MOBILE_HEIGHT = 1920;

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

const stepRange = (i: number) => {
  const sceneFrames = WORKSHOP_MOBILE_DURATION_FRAMES / STEPS.length;
  const start = Math.round(i * sceneFrames);
  const end = Math.round((i + 1) * sceneFrames);
  return { start, end, length: end - start };
};

const Scene: React.FC<{ step: Step; index: number }> = ({ step, index }) => {
  const frame = useCurrentFrame();
  const { start, length } = stepRange(index);

  const local = frame - start;
  if (local < 0 || local > length) return null;

  const fadeIn = 24;
  const fadeOut = 24;

  const opacity = interpolate(
    local,
    [0, fadeIn, length - fadeOut, length],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const scale = interpolate(local, [0, length], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(local, [0, length], [0, -1.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
          objectPosition: "center",
          transform: `scale(${scale}) translateY(${ty}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,10,12,0.05) 0%, transparent 25%, rgba(10,10,12,0.4) 55%, rgba(10,10,12,0.92) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 120,
          opacity: textOpacity,
          transform: `translateY(${textY}px)`,
          color: PAPER_WARM,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 28,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: `${PAPER_SOFT}b0`,
            marginBottom: 28,
          }}
        >
          {step.index} · {step.title}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 60,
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

export const WorkshopFilmMobile: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: INK }}>
      {STEPS.map((step, i) => (
        <Scene key={step.src} step={step} index={i} />
      ))}
    </AbsoluteFill>
  );
};
