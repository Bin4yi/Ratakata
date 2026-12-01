import React from "react";
import { Composition, Still } from "remotion";
import { Thumbnail, ThumbnailPitch } from "./Thumbnail";
import { Main, type MainProps } from "./Main";
import { FPS, TOTAL } from "./timeline";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="RatakataDemo"
    component={Main as unknown as React.FC<Record<string, unknown>>}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{ bgm: true, subtitles: true } satisfies MainProps}
  />
  <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
  <Still id="ThumbnailPitch" component={ThumbnailPitch} width={1280} height={720} />
  </>
);
