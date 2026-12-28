import { Button } from "@r_masseater/dorvelin";
import type { sourceSchema } from "aredoko-protocol";
import { Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Trash2 } from "lucide";

import { Badge, Icon } from "#/ui/index.ts";

import type { NamedFolder } from "./known-folders.ts";
import { SourceName } from "./source-name.ts";

/** @hime5 aredoko-desktop.source-row.remove */
const REMOVE = "登録を外す";

type Removing<Msg> = Readonly<{
  named: Option.Option<NamedFolder>;
  removing: boolean;
  onRemove: Msg;
}>;

/** @stability experimental */
export const SourceRow = <Msg>(
  html: Html.H<Msg>,
  source: ReturnType<typeof sourceSchema>["Type"],
  { named, removing, onRemove }: Removing<Msg>,
): View.Content<Msg> => {
  const removable = pipe(
    named,
    Option.map((folder) => folder.removable),
    Option.getOrElse(() => true),
  );
  const remove = html.button
    .class("button", "button-ghost", "button-icon-sm")
    .attrs({ "aria-label": REMOVE, title: REMOVE })
    .children(Icon(html, Trash2));
  return html.li
    .class("source")
    .key(source.id.toString())
    .children(
      SourceName(html, source, named),
      Badge(html, "outline", `${source.packages.toString()} 件`),
      removable &&
        Button(html, { element: remove, props: { disabled: removing }, onPress: onRemove }),
    );
};
