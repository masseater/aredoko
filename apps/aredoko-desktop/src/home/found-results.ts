import { Array as Arr } from "effect";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { ChevronDown } from "lucide";

import type { LoadStatus } from "#/api/index.ts";
import type { LoadPreview } from "#/asset/index.ts";
import { ActionButton } from "#/ui/index.ts";

import { NothingFound } from "./nothing-found.ts";
import { ResultGrid } from "./result-grid.ts";
import type { Results } from "./search-view.ts";

/** @hime5 aredoko-desktop.found-results.empty */
const EMPTY = "見つかりませんでした";

/** @hime5 aredoko-desktop.found-results.others */
const OTHERS = "ほかの候補";

/** @hime5 aredoko-desktop.found-results.show-labels */
const SHOW_LABELS = { true: "近いものを見る", false: "ほかの候補を見る" } as const;

/** @hime5 aredoko-desktop.found-results.needed */
type Needed = Component.Shared<"Finding"> | Component.Shared<"Scanned"> | LoadPreview | LoadStatus;

/** @hime5 aredoko-desktop.found-results.found */
type Found = Readonly<{ matches: Results; others: Results }>;

type Showing<Msg> = Readonly<{ othersShown: boolean; onShowOthers: Msg }>;

const Others = <Msg>(
  html: Html.H<Msg>,
  { matches, others }: Found,
  { othersShown, onShowOthers }: Showing<Msg>,
): View.Input<Msg, Needed> => {
  if (Arr.isReadonlyArrayEmpty(others)) {
    return false;
  }
  const nothingClose = Arr.isReadonlyArrayEmpty(matches);
  if (!othersShown) {
    return ActionButton(html, {
      icon: ChevronDown,
      label: SHOW_LABELS[`${nothingClose}`],
      onPress: onShowOthers,
    });
  }
  return html.section
    .class("others")
    .children(
      !nothingClose && html.h2.class("body", "quiet").children(OTHERS),
      ResultGrid(html, { props: { results: others }, key: "others" }),
    );
};

const Matches = <Msg>(html: Html.H<Msg>, matches: Results): View.Content<Msg, Needed> => {
  if (Arr.isReadonlyArrayEmpty(matches)) {
    return NothingFound(html, EMPTY);
  }
  return ResultGrid(html, { props: { results: matches }, key: "matches" });
};

/** @stability experimental */
export const FoundResults = <Msg>(
  html: Html.H<Msg>,
  found: Found,
  showing: Showing<Msg>,
): View.Content<Msg, Needed> =>
  html.div.class("found").children(Matches(html, found.matches), Others(html, found, showing));
