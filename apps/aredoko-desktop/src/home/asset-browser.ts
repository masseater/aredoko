import { Array as Arr, Match, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Mount, UiSchema } from "effect/ui";
import { Html, HtmlMount } from "effect/ui/html";

import { ListAssets } from "#/api/index.ts";
import { Finding } from "#/asset/index.ts";
import { unloaded } from "#/ui/index.ts";

import { NothingFound } from "./nothing-found.ts";
import { ResultGrid } from "./result-grid.ts";

/** @hime5 aredoko-desktop.asset-browser.empty */
const EMPTY = "該当するアセットがありません";

/** @hime5 aredoko-desktop.asset-browser.ahead */
const AHEAD = { rootMargin: "0px 0px 100% 0px" } as const;

/** @hime5 aredoko-desktop.asset-browser.message */
const BrowserMessage = UiSchema.TaggedEnum({ SawEnd: { shown: Schema.Boolean } });

/** @hime5 aredoko-desktop.asset-browser.seen-end */
const seenEnd = pipe(
  HtmlMount.OnScreen(AHEAD),
  Mount.map((shown) => BrowserMessage.SawEnd({ shown })),
);

/** @stability experimental */
export const AssetBrowser = Html.component({
  name: "AssetBrowser",
  model: Schema.Struct({}),
  message: BrowserMessage,
  reads: { finding: Finding },
  queries: {
    assets: {
      query: ListAssets,
      args: ({ reads }) => ({ packageId: reads.finding.packageId, kinds: reads.finding.kinds }),
      dropPrevious: true,
    },
  },
}).make({
  init: () => ({}),
  update: {
    SawEnd: (step, { shown }) => {
      if (shown) {
        return step.loadMore("assets");
      }
      return step.model;
    },
  },
  view: (html) =>
    AsyncResult.match(html.queries.assets, {
      ...unloaded(html),
      onSuccess: ({ value: { items, pages, more } }) => {
        if (Arr.isReadonlyArrayEmpty(items)) {
          return html.div.children(NothingFound(html, EMPTY));
        }
        const end = html.div.class("end");
        return html.div.class("browser").children(
          ResultGrid(html, { props: { results: items } }),
          Match.valueTags(more, {
            Available: () => end.key(`end-${pages.length.toString()}`).onMount(seenEnd),
            Loading: () => end,
            Failed: () => end,
            End: () => end,
          }),
        );
      },
    }),
});
