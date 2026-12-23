import React from "react";
import { Composition } from "remotion";
import { Episode } from "./ep/Episode";
import { TOTAL, FPS } from "./ep/story";
export const Root: React.FC = () => (
  <Composition id="Episode" component={Episode} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
