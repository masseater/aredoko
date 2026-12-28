import { AsyncResult } from "effect/reactivity";
import { Html } from "effect/ui/html";

import { LoadStatus } from "#/api/index.ts";
import { IndexingProgress } from "#/follow-indexing/index.ts";
import { RevealLogButton } from "#/reveal-server-log/index.ts";
import { STATELESS, UNCHANGING } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.server-status.starting */
const STARTING = "起動しています…";

/** @hime5 aredoko-desktop.server-status.unreachable */
const UNREACHABLE = "接続できません";

/** @stability experimental */
export const ServerStatus = Html.component({
  name: "ServerStatus",
  ...STATELESS,
  queries: { status: { query: LoadStatus, args: () => ({}) } },
}).make({
  ...UNCHANGING,
  view: (html) =>
    AsyncResult.match(html.queries.status, {
      onInitial: () => html.div.children(html.p.class("small", "quiet").children(STARTING)),
      onFailure: () =>
        html.div
          .class("unreachable")
          .children(html.p.class("alarm").children(UNREACHABLE), RevealLogButton(html, {})),
      onSuccess: () => html.div.children(IndexingProgress(html, { props: { small: true } })),
    }),
});
