import { Composition } from "remotion";
import { Thumbnail, THUMBNAIL_FPS, THUMBNAIL_DURATION_FRAMES } from "./Thumbnail";
import {
  WorkshopFilm,
  WORKSHOP_FPS,
  WORKSHOP_DURATION_FRAMES,
  WORKSHOP_WIDTH,
  WORKSHOP_HEIGHT,
} from "./WorkshopFilm";
import {
  WorkshopFilmMobile,
  WORKSHOP_MOBILE_FPS,
  WORKSHOP_MOBILE_DURATION_FRAMES,
  WORKSHOP_MOBILE_WIDTH,
  WORKSHOP_MOBILE_HEIGHT,
} from "./WorkshopFilmMobile";

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Thumbnail"
        component={Thumbnail}
        durationInFrames={THUMBNAIL_DURATION_FRAMES}
        fps={THUMBNAIL_FPS}
        width={1920}
        height={1080}
      />
      <Composition
        id="WorkshopFilm"
        component={WorkshopFilm}
        durationInFrames={WORKSHOP_DURATION_FRAMES}
        fps={WORKSHOP_FPS}
        width={WORKSHOP_WIDTH}
        height={WORKSHOP_HEIGHT}
      />
      <Composition
        id="WorkshopFilmMobile"
        component={WorkshopFilmMobile}
        durationInFrames={WORKSHOP_MOBILE_DURATION_FRAMES}
        fps={WORKSHOP_MOBILE_FPS}
        width={WORKSHOP_MOBILE_WIDTH}
        height={WORKSHOP_MOBILE_HEIGHT}
      />
    </>
  );
};
