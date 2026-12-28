import { Option, Schema, String as Str, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { messageOf } from "#/api/index.ts";
import { Finding, FindingMessage, SearchAssets } from "#/asset/index.ts";
import { Notice } from "#/ui/index.ts";

import { FoundResults } from "./found-results.ts";
import { searchViewOf } from "./search-view.ts";
import type { SearchPhase } from "./search-view.ts";

/** @hime5 aredoko-desktop.search-results.message */
const ResultsMessage = UiSchema.TaggedEnum({ PressedShowOthers: {} });

const phaseOf = (query: string, result: AsyncResult.AsyncResult<unknown, unknown>): SearchPhase => {
  if (Str.isEmpty(Str.trim(query))) {
    return "idle";
  }
  if (AsyncResult.isInitial(result)) {
    return "searching";
  }
  return "settled";
};

/** @stability experimental */
export const SearchResults = Html.component({
  name: "SearchResults",
  model: Schema.Struct({}),
  message: ResultsMessage,
  reads: { finding: Finding },
  queries: {
    found: {
      query: SearchAssets,
      args: ({ reads: { finding } }) =>
        pipe(
          Option.some({
            query: finding.query,
            kinds: finding.kinds,
            packageId: finding.packageId,
          }),
          Option.filter(({ query }) => Str.isNonEmpty(Str.trim(query))),
          Option.getOrUndefined,
        ),
      dropPrevious: true,
    },
  },
}).make({
  init: () => ({}),
  update: {
    PressedShowOthers: (step) => step.send(Finding, FindingMessage.ShowedOthers()),
  },
  view: (html) => {
    const { found } = html.queries;
    const { query, othersShown } = html.reads.finding;
    const view = searchViewOf({
      phase: phaseOf(query, found),
      failure: pipe(AsyncResult.cause(found), Option.map(messageOf)),
      results: AsyncResult.value(found),
    });
    if (view.status === "idle") {
      return html.div.attr("hidden", "");
    }
    if (view.status === "message") {
      return html.div.children(Notice(html, { tone: view.tone }, view.text));
    }
    return FoundResults(html, view, {
      othersShown,
      onShowOthers: ResultsMessage.PressedShowOthers(),
    });
  },
});
