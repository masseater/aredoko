import { Option, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Html } from "effect/ui/html";

import { LoadStatus } from "#/api/index.ts";
import { AddFolders, SourceList } from "#/manage-sources/index.ts";
import { RevealLogButton } from "#/reveal-server-log/index.ts";
import { STATELESS, UNCHANGING } from "#/ui/index.ts";

import { AutostartSetting } from "./autostart-setting.ts";

/** @hime5 aredoko-desktop.settings-page.title */
const TITLE = "設定";

/** @hime5 aredoko-desktop.settings-page.folders */
const FOLDERS = "フォルダ";

/** @hime5 aredoko-desktop.settings-page.name */
const NAME = "aredoko";

/** @stability experimental */
export const SettingsPage = Html.component({
  name: "SettingsPage",
  ...STATELESS,
  queries: { status: { query: LoadStatus, args: () => ({}) } },
}).make({
  ...UNCHANGING,
  view: (html) => {
    const version = pipe(
      AsyncResult.value(html.queries.status),
      Option.map((status) => `${NAME} ${status.version}`),
      Option.getOrElse(() => NAME),
    );
    const folders = html.section
      .class("stack-2")
      .children(
        html.h3.class("body", "strong").children(FOLDERS),
        SourceList(html, {}),
        AddFolders(html, { props: { stacked: false } }),
      );
    return html.section
      .class("settings")
      .children(
        html.h2.class("page-title").children(TITLE),
        folders,
        AutostartSetting(html, {}),
        html.div.class("row").children(RevealLogButton(html, {})),
        html.p.class("small", "quiet").children(version),
      );
  },
});
