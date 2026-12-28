import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { messageOf } from "#/api/index.ts";

import { Loading, Notice } from "./notice.ts";

type Unloaded<Msg> = Readonly<{
  onInitial: () => View.Content<Msg>;
  onFailure: (failure: Readonly<{ cause: Parameters<typeof messageOf>[0] }>) => View.Content<Msg>;
}>;

/** @stability experimental */
export const unloaded = <Msg>(html: Html.H<Msg>): Unloaded<Msg> => ({
  onInitial: () => html.div.children(Loading(html)),
  onFailure: ({ cause }) => html.div.children(Notice(html, { tone: "error" }, messageOf(cause))),
});
