import type { summarySchema } from "aredoko-protocol";
import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { Badge } from "#/ui/index.ts";

import { KIND_LABELS } from "./asset-kinds.ts";

type Summary = ReturnType<typeof summarySchema>["Type"];

const fieldsOf = (
  summary: Summary,
): readonly Readonly<{ label: string; values: readonly string[] }>[] =>
  pipe(
    [
      { label: "対応アバター", values: summary.avatars },
      { label: "シェーダー", values: summary.shaders },
      { label: "色", values: summary.colors },
    ],
    Arr.filter(({ values }) => Arr.isReadonlyArrayNonEmpty(values)),
  );

/** @stability experimental */
export const PackageSummary = <Msg>(html: Html.H<Msg>, summary: Summary): View.Content<Msg> => {
  const counts = pipe(
    summary.counts,
    Arr.filter(({ kind }) => kind !== "other"),
    Arr.map(({ kind, count }) =>
      Badge(html, "secondary", `${KIND_LABELS[kind]} ${count.toString()}`),
    ),
  );
  const fields = pipe(
    fieldsOf(summary),
    Arr.map(({ label, values }) =>
      html.div
        .class("stack-1")
        .children(
          html.dt.class("field-name").children(label),
          html.dd.class("body").children(Arr.join(values, "、")),
        ),
    ),
  );
  return html.div
    .class("stack-4")
    .children(html.div.class("badges").children(counts), html.dl.class("stack-3").children(fields));
};
