import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

/** @hime5 aredoko-desktop.notice.loading */
const LOADING = "読み込んでいます…";

/** @hime5 aredoko-desktop.notice.tone */
export type Tone = "muted" | "error";

/** @hime5 aredoko-desktop.notice.look */
type Look = Readonly<{ tone?: Tone; small?: boolean }>;

/** @stability experimental */
export const Notice = <Msg>(
  html: Html.H<Msg>,
  { tone = "muted", small = false }: Look,
  ...children: View.Children<Msg, never>
): View.Content<Msg> =>
  html.p
    .class("notice", tone === "error" && "notice-error", small && "notice-small")
    .children(...children);

/** @stability experimental */
export const Loading = <Msg>(html: Html.H<Msg>): View.Content<Msg> => Notice(html, {}, LOADING);
