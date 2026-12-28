import { Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Html } from "effect/ui/html";
import { LoaderCircle } from "lucide";

import { LoadStatus } from "#/api/index.ts";
import { Icon, STATELESS, UNCHANGING } from "#/ui/index.ts";

/** @stability experimental */
export const IndexingProgress = Html.component({
  name: "IndexingProgress",
  props: Schema.Struct({ small: Schema.Boolean }),
  ...STATELESS,
  queries: { status: { query: LoadStatus, args: () => ({}) } },
}).make({
  ...UNCHANGING,
  view: (html) =>
    pipe(
      AsyncResult.value(html.queries.status),
      Option.filter(({ indexing }) => indexing && AsyncResult.isSuccess(html.queries.status)),
      Option.match({
        onNone: () => html.p.attr("hidden", ""),
        onSome: ({ step: { done, total } }) =>
          html.p
            .class("progress", html.props.small && "progress-small")
            .children(
              Icon(html, LoaderCircle, "spinning"),
              `${done.toString()} / ${total.toString()}`,
            ),
      }),
    ),
});
