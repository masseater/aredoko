import type { packageSchema } from "aredoko-protocol";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { PackageSummary } from "#/asset/index.ts";
import { BoothSection } from "#/link-booth/index.ts";
import type { LinkBooth } from "#/link-booth/index.ts";
import { OpenerButton, TargetSchema } from "#/ui/index.ts";
import type { OpenTarget } from "#/ui/index.ts";

/** @stability experimental */
export const ScopeHeader = <Msg>(
  html: Html.H<Msg>,
  item: ReturnType<typeof packageSchema>["Type"],
): View.Content<Msg, Component.Shared<"BoothDraft"> | LinkBooth | OpenTarget> => {
  const header = html.header
    .class("stack-2")
    .children(
      html.h3.class("package-name").children(item.name),
      html.p.class("small", "quiet", "breaking").children(item.path),
      OpenerButton(html, { props: { target: TargetSchema.Folder({ path: item.path }) } }),
    );
  return html.section
    .class("scope-header")
    .key(item.id.toString())
    .children(
      html.div.class("scope-summary").children(header, PackageSummary(html, item.summary)),
      html.div.class("scope-booth").children(BoothSection(html, item)),
    );
};
