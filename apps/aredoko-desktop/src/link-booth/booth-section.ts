import type { boothItemSchema, packageSchema } from "aredoko-protocol";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { OpenerButton, TargetSchema } from "#/ui/index.ts";
import type { OpenTarget } from "#/ui/index.ts";

import { BoothLinkForm } from "./booth-link-form.ts";
import type { LinkBooth } from "./link-booth.ts";

/** @hime5 aredoko-desktop.booth-section.title */
const TITLE = "BOOTH";

type Drawn<Msg> = View.Content<Msg, Component.Shared<"BoothDraft"> | LinkBooth | OpenTarget>;

const BoothItemCard = <Msg>(
  html: Html.H<Msg>,
  { name, shop, price, url }: ReturnType<typeof boothItemSchema>["Type"],
): Drawn<Msg> =>
  html.div
    .class("booth-item")
    .children(
      html.p.class("body", "strong").children(name),
      html.p.class("small", "quiet").children(`${shop}・${price}`),
      OpenerButton(html, { props: { target: TargetSchema.Booth({ url }) }, key: url }),
    );

const BoothBody = <Msg>(
  html: Html.H<Msg>,
  { id, booth }: ReturnType<typeof packageSchema>["Type"],
): Drawn<Msg> => {
  if (booth === null) {
    return BoothLinkForm(html, { props: { packageId: id }, key: id.toString() });
  }
  return BoothItemCard(html, booth);
};

/** @stability experimental */
export const BoothSection = <Msg>(
  html: Html.H<Msg>,
  item: ReturnType<typeof packageSchema>["Type"],
): Drawn<Msg> =>
  html.section
    .class("stack-2")
    .children(html.h4.class("body", "strong").children(TITLE), BoothBody(html, item));
