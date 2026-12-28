import { Button } from "@r_masseater/dorvelin";
import { assetKindSchema } from "aredoko-protocol";
import { Array as Arr, Schema, pipe } from "effect";
import { UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { ChevronLeft, ChevronRight } from "lucide";

import { Finding, FindingMessage, KIND_LABELS, SEARCHABLE_KINDS } from "#/asset/index.ts";
import { Icon } from "#/ui/index.ts";

import { ScrollChips } from "./scroll-chips.ts";

/** @hime5 aredoko-desktop.kind-chips.label */
const LABEL = "種類";

/** @hime5 aredoko-desktop.kind-chips.arrows */
const ARROWS = { start: ChevronLeft, end: ChevronRight } as const;

/** @hime5 aredoko-desktop.kind-chips.message */
const ChipsMessage = UiSchema.TaggedEnum({ PressedKind: { kind: assetKindSchema() } });

const variantOf = (pressed: boolean): string => {
  if (pressed) {
    return "button-secondary";
  }
  return "button-outline";
};

const Arrow = <Msg>(html: Html.H<Msg>, side: keyof typeof ARROWS): View.Content<Msg> =>
  html.span
    .class("chips-arrow")
    .attr("data-side", side)
    .children(
      html.button
        .class("chips-arrow-button")
        .attrs({ type: "button", "aria-hidden": "true", tabindex: "-1" })
        .children(Icon(html, ARROWS[side])),
    );

/** @stability experimental */
export const KindChips = Html.component({
  name: "KindChips",
  model: Schema.Struct({}),
  message: ChipsMessage,
  reads: { finding: Finding },
}).make({
  init: () => ({}),
  update: {
    PressedKind: (step, { kind }) => step.send(Finding, FindingMessage.ToggledKind({ kind })),
  },
  view: (html) => {
    const chips = pipe(
      SEARCHABLE_KINDS,
      Arr.map((kind) => {
        const pressed = Arr.contains(html.reads.finding.kinds, kind);
        const chip = html.button
          .class("button", "button-xs", variantOf(pressed))
          .attr("aria-pressed", `${pressed}`)
          .children(KIND_LABELS[kind]);
        return html.li.children(
          Button(html, { element: chip, onPress: ChipsMessage.PressedKind({ kind }) }),
        );
      }),
    );
    return html.nav
      .class("chips")
      .attr("aria-label", LABEL)
      .onMount(ScrollChips())
      .children(
        html.ul.class("chips-scroller").attr("role", "list").children(chips),
        Arrow(html, "start"),
        Arrow(html, "end"),
      );
  },
});
