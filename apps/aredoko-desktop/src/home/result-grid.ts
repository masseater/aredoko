import { Button } from "@r_masseater/dorvelin";
import { fileNameOf, searchResultSchema } from "aredoko-protocol";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { Finding, FindingMessage, ResultPreview, originOf } from "#/asset/index.ts";
import type { LoadPreview } from "#/asset/index.ts";
import { Scanned, analysisOf } from "#/follow-indexing/index.ts";

type Result = ReturnType<typeof searchResultSchema>["Type"];

/** @hime5 aredoko-desktop.result-grid.results */
const ResultsSchema = Schema.Array(searchResultSchema());

/** @hime5 aredoko-desktop.result-grid.message */
const GridMessage = UiSchema.TaggedEnum({ PressedResult: { result: searchResultSchema() } });

/** @hime5 aredoko-desktop.result-grid.tile */
type Tile = Readonly<{ result: Result; active: boolean; waiting: boolean; now: boolean }>;

const Thumbnail = <Msg>(
  html: Html.H<Msg>,
  { result, active, waiting, now }: Tile,
): View.Content<Msg, LoadPreview> => {
  const preview = html.span
    .class("thumbnail-preview", waiting && "thumbnail-waiting")
    .children(ResultPreview(html, result));
  return html.span
    .class("thumbnail", active && "thumbnail-active")
    .children(preview, now && html.span.class("scan").attr("aria-hidden", "true"));
};

/** @stability experimental */
export const ResultGrid = Html.component({
  name: "ResultGrid",
  props: Schema.Struct({ results: ResultsSchema }),
  model: Schema.Struct({}),
  message: GridMessage,
  reads: { finding: Finding, scan: Scanned },
}).make({
  init: () => ({}),
  update: {
    PressedResult: (step, { result }) =>
      step.send(Finding, FindingMessage.SelectedResult({ result })),
  },
  view: (html) => {
    const { finding, scan } = html.reads;
    const tiles = pipe(
      html.props.results,
      Arr.map((result) => {
        const active = Option.exists(finding.selected, ({ assetId }) => assetId === result.assetId);
        const tile = html.button
          .class("tile")
          .attrs({
            "aria-pressed": `${active}`,
            title: `${result.pathname}\n${result.packageName}`,
          })
          .children(
            Thumbnail(html, { result, active, ...analysisOf(scan, result) }),
            html.span.class("tile-name").children(fileNameOf(result.pathname)),
            html.span.class("tile-origin").children(originOf(result)),
          );
        return html.li
          .key(result.assetId.toString())
          .children(
            Button(html, { element: tile, onPress: GridMessage.PressedResult({ result }) }),
          );
      }),
    );
    return html.ul.class("grid").attr("role", "list").children(tiles);
  },
});
