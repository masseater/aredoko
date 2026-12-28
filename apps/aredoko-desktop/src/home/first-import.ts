import { Html } from "effect/ui/html";
import { PackagePlus } from "lucide";

import { AddFolders, ImportResult, Imports } from "#/manage-sources/index.ts";
import { Icon, STATELESS, UNCHANGING } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.first-import.drop-here */
export const DROP_HERE = "ここにドロップ";

/** @stability experimental */
export const FirstImport = Html.component({
  name: "FirstImport",
  ...STATELESS,
  reads: { last: Imports },
}).make({
  ...UNCHANGING,
  view: (html) =>
    html.div
      .class("first-import")
      .children(
        html.div
          .class("first-drop")
          .children(Icon(html, PackagePlus, "icon-drop"), html.p.class("body").children(DROP_HERE)),
        AddFolders(html, { props: { stacked: true } }),
        ImportResult(html, html.reads.last),
      ),
});
