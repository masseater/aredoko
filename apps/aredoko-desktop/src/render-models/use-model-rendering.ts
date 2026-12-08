import { useEffect } from "react";

import { startRendering } from "#/render-models/render-loop.ts";

export const useModelRendering = (): void => {
  useEffect(startRendering, []);
};
