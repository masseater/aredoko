/** @hime5 aredoko-desktop.reveal-offset.floor */
const FLOOR = 0;

/** @hime5 aredoko-desktop.reveal-offset.half */
const HALF = 2;

/** @hime5 aredoko-desktop.reveal-offset.placement */
export type Placement = Readonly<{
  chipStart: number;
  chipWidth: number;
  viewWidth: number;
  scrollLeft: number;
  margin: number;
}>;

const isClear = ({ chipStart, chipWidth, viewWidth, scrollLeft, margin }: Placement): boolean =>
  chipStart >= scrollLeft + margin && chipStart + chipWidth <= scrollLeft + viewWidth - margin;

export const revealOffset = (placement: Placement): number => {
  if (isClear(placement)) {
    return placement.scrollLeft;
  }
  const { chipStart, chipWidth, viewWidth } = placement;
  return Math.max(FLOOR, chipStart - (viewWidth - chipWidth) / HALF);
};
