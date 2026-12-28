import { Effect, Option, String as Str, pipe } from "effect";
import type { Scope } from "effect";
import { Component, Mount } from "effect/ui";

import { revealOffset } from "./reveal-offset.ts";

/** @hime5 aredoko-desktop.scroll-chips.scroller */
const SCROLLER = "ul";

/** @hime5 aredoko-desktop.scroll-chips.arrow */
const ARROW = "[data-side]";

/** @hime5 aredoko-desktop.scroll-chips.pressed */
const PRESSED = '[aria-pressed="true"]';

/** @hime5 aredoko-desktop.scroll-chips.observed */
const OBSERVED = { subtree: true, attributeFilter: ["aria-pressed"] };

/** @hime5 aredoko-desktop.scroll-chips.page-ratio */
const PAGE_RATIO = 0.8;

const marginOf = (scroller: HTMLElement): number =>
  pipe(getComputedStyle(scroller).scrollPaddingInlineStart, Str.replace("px", ""), Number);

const reveal = (scroller: HTMLElement, chip: HTMLElement): void => {
  const chipStart =
    chip.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft;
  scroller.scrollTo({
    left: revealOffset({
      chipStart,
      chipWidth: chip.offsetWidth,
      viewWidth: scroller.clientWidth,
      scrollLeft: scroller.scrollLeft,
      margin: marginOf(scroller),
    }),
  });
};

const pressedAt = (scroller: HTMLElement, changed: Node): Option.Option<HTMLElement> =>
  pipe(
    Option.some(changed),
    Option.filter((node) => node instanceof HTMLElement),
    Option.filter((node) => node.matches(PRESSED)),
    Option.orElse(() => Option.fromNullOr(scroller.querySelector<HTMLElement>(PRESSED))),
  );

const revealPressed = (scroller: HTMLElement, changed: Node): void => {
  pipe(
    pressedAt(scroller, changed),
    Option.map((chip) => {
      reveal(scroller, chip);
      return chip;
    }),
  );
};

const followingPressed = (
  scroller: HTMLElement,
): Effect.Effect<MutationObserver, never, Scope.Scope> =>
  Effect.acquireRelease(
    Effect.sync(() => {
      const observer = new MutationObserver((records) => {
        for (const { target } of records) {
          revealPressed(scroller, target);
        }
      });
      revealPressed(scroller, scroller);
      observer.observe(scroller, OBSERVED);
      return observer;
    }),
    (observer) =>
      Effect.sync(() => {
        observer.disconnect();
      }),
  );

const movedBy = (scroller: HTMLElement, side: string): number => {
  const distance = scroller.clientWidth * PAGE_RATIO;
  if (side === "start") {
    return -distance;
  }
  return distance;
};

const pagingWithArrows = (
  row: HTMLElement,
  scroller: HTMLElement,
): Effect.Effect<AbortController, never, Scope.Scope> => {
  const page = ({ target }: Readonly<Event>): void => {
    if (!(target instanceof Element)) {
      return;
    }
    const arrow = target.closest<HTMLElement>(ARROW);
    if (arrow !== null) {
      scroller.scrollBy({ left: movedBy(scroller, arrow.dataset["side"] ?? "") });
    }
  };
  return Effect.acquireRelease(
    Effect.sync(() => {
      const stopped = new AbortController();
      row.addEventListener("click", page, { signal: stopped.signal });
      return stopped;
    }),
    (stopped) =>
      Effect.sync(() => {
        stopped.abort();
      }),
  );
};

/** @stability experimental */
export const ScrollChips = Mount.make("ScrollChips", {}, (row: HTMLElement) =>
  pipe(
    Option.fromNullOr(row.querySelector<HTMLElement>(SCROLLER)),
    Option.match({
      onNone: () => Effect.void,
      onSome: (scroller) =>
        Effect.all([followingPressed(scroller), pagingWithArrows(row, scroller)], {
          concurrency: 1,
        }),
    }),
    Effect.as(Component.noop),
  ),
);
