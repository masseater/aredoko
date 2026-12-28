import type { sourceSchema } from "aredoko-protocol";
import { Option } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { Badge } from "#/ui/index.ts";

import type { NamedFolder } from "./known-folders.ts";

type Source = ReturnType<typeof sourceSchema>["Type"];

/** @hime5 aredoko-desktop.source-name.kind-labels */
const KIND_LABELS: Readonly<Record<Source["kind"], string>> = {
  folder: "フォルダ",
  project: "Unity プロジェクト",
};

/** @stability experimental */
export const SourceName = <Msg>(
  html: Html.H<Msg>,
  { kind, path }: Source,
  named: Option.Option<NamedFolder>,
): View.Input<Msg> =>
  Option.match(named, {
    onNone: () => [
      Badge(html, "secondary", KIND_LABELS[kind]),
      html.span.class("source-name").attr("title", path).children(path),
    ],
    onSome: ({ name }) =>
      html.span.class("source-name", "strong").attr("title", path).children(name),
  });
