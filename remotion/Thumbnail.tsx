import {
  AbsoluteFill,
  Img,
  Video,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const THUMBNAIL_FPS = 30;
const SECONDS = 25;
export const THUMBNAIL_DURATION_FRAMES = THUMBNAIL_FPS * SECONDS;

const INK = "#0A0A0C";
const PAPER_WARM = "#E8E0D0";
const PAPER_SOFT = "#C8BFA8";

const FONT_DISPLAY =
  "ui-serif, 'Source Serif 4', Georgia, 'Times New Roman', serif";
const FONT_MONO = "ui-monospace, 'JetBrains Mono', 'SF Mono', Menlo, monospace";

/**
 * Crossfade helper: returns 0 outside [start, start+duration], 1 in the middle,
 * with `fade` frames of fade-in and fade-out at each edge.
 */
const sceneOpacity = (
  frame: number,
  start: number,
  duration: number,
  fade = 18,
) => {
  const local = frame - start;
  if (local < 0 || local > duration) return 0;
  if (local < fade) return interpolate(local, [0, fade], [0, 1]);
  if (local > duration - fade)
    return interpolate(local, [duration - fade, duration], [1, 0]);
  return 1;
};

/** Slow Ken Burns: scale 1 → 1.08 + small translateY pan. */
const kenBurns = (frame: number, duration: number) => {
  const t = Math.min(Math.max(frame / duration, 0), 1);
  const scale = 1 + t * 0.08;
  const ty = t * -1.5;
  return { transform: `scale(${scale}) translateY(${ty}%)` };
};

const Wordmark: React.FC<{ subtitle?: string }> = ({ subtitle }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 18,
      color: PAPER_WARM,
      textAlign: "center",
    }}
  >
    <div
      style={{
        fontFamily: FONT_MONO,
        fontSize: 16,
        textTransform: "uppercase",
        letterSpacing: "0.3em",
        color: `${PAPER_SOFT}b8`,
      }}
    >
      林 — Hudson Valley, NY
    </div>
    <div
      style={{
        fontFamily: FONT_DISPLAY,
        fontSize: 96,
        fontWeight: 300,
        letterSpacing: "-0.02em",
        lineHeight: 1.05,
      }}
    >
      Hudson Pen Works
    </div>
    {subtitle && (
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 22,
          color: PAPER_SOFT,
          maxWidth: 700,
        }}
      >
        {subtitle}
      </div>
    )}
  </div>
);

const SectionLabel: React.FC<{ children: React.ReactNode; align?: "left" | "right" }> = ({
  children,
  align = "left",
}) => (
  <div
    style={{
      position: "absolute",
      bottom: 64,
      [align]: 64,
      fontFamily: FONT_MONO,
      fontSize: 14,
      letterSpacing: "0.3em",
      textTransform: "uppercase",
      color: `${PAPER_WARM}cc`,
    }}
  >
    {children}
  </div>
);

export const Thumbnail: React.FC = () => {
  const frame = useCurrentFrame();
  const fps = THUMBNAIL_FPS;
  const F = (s: number) => Math.round(s * fps);

  // Scene definitions (start, duration) in seconds:
  const SCENES = {
    intro: { start: 0, dur: 3 },
    workshop: { start: 3, dur: 5 },
    ritual: { start: 8, dur: 5 },
    pen: { start: 13, dur: 5 },
    portrait: { start: 18, dur: 5 },
    outro: { start: 22, dur: 3 },
  };

  return (
    <AbsoluteFill style={{ background: INK }}>
      {/* INTRO — wordmark over dark */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, F(SCENES.intro.start), F(SCENES.intro.dur)),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Wordmark subtitle="A pen made by one person, by hand." />
      </AbsoluteFill>

      {/* WORKSHOP — Ken Burns on the establishing still */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(
            frame,
            F(SCENES.workshop.start),
            F(SCENES.workshop.dur),
          ),
        }}
      >
        <Img
          src={staticFile("images/workshop/establishing.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...kenBurns(frame - F(SCENES.workshop.start), F(SCENES.workshop.dur)),
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(10,10,12,0.25) 0%, transparent 30%, transparent 60%, rgba(10,10,12,0.6) 100%)",
          }}
        />
        <SectionLabel>The workshop</SectionLabel>
      </AbsoluteFill>

      {/* RITUAL — the writing video */}
      <Sequence
        from={F(SCENES.ritual.start)}
        durationInFrames={F(SCENES.ritual.dur)}
      >
        <AbsoluteFill
          style={{
            opacity: sceneOpacity(
              frame,
              F(SCENES.ritual.start),
              F(SCENES.ritual.dur),
            ),
          }}
        >
          <Video
            src={staticFile("videos/ritual-stroke.mp4")}
            startFrom={0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(10,10,12,0.2) 0%, transparent 30%, transparent 60%, rgba(10,10,12,0.55) 100%)",
            }}
          />
          <SectionLabel>The first stroke</SectionLabel>
        </AbsoluteFill>
      </Sequence>

      {/* PEN — Ken Burns on still life */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, F(SCENES.pen.start), F(SCENES.pen.dur)),
        }}
      >
        <Img
          src={staticFile("images/hero/pen-still.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...kenBurns(frame - F(SCENES.pen.start), F(SCENES.pen.dur)),
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, transparent 60%, rgba(10,10,12,0.6) 100%)",
          }}
        />
        <SectionLabel align="right">Ebonite · 14k · urushi</SectionLabel>
      </AbsoluteFill>

      {/* PORTRAIT — the maker */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(
            frame,
            F(SCENES.portrait.start),
            F(SCENES.portrait.dur),
          ),
        }}
      >
        <Img
          src={staticFile("images/portrait/maker.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            ...kenBurns(
              frame - F(SCENES.portrait.start),
              F(SCENES.portrait.dur),
            ),
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(90deg, rgba(10,10,12,0.55) 0%, transparent 50%)",
          }}
        />
        <SectionLabel>By the hand that made it</SectionLabel>
      </AbsoluteFill>

      {/* OUTRO — wordmark + attribution */}
      <AbsoluteFill
        style={{
          opacity: sceneOpacity(frame, F(SCENES.outro.start), F(SCENES.outro.dur)),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <Wordmark />
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 14,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: `${PAPER_SOFT}aa`,
          }}
        >
          2nx.co · A design exercise
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
