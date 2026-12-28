import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { LoadStatus } from "#/api/index.ts";
import { IndexingProgress } from "#/follow-indexing/index.ts";
import { Notice } from "#/ui/index.ts";

/** @stability experimental */
export const NothingFound = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg, LoadStatus> =>
  html.div
    .class("stack-2")
    .children(Notice(html, {}, text), IndexingProgress(html, { props: { small: false } }));
