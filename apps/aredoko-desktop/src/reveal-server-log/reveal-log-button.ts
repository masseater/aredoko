import { Button } from "@r_masseater/dorvelin";
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { FileText } from "lucide";

import { Icon } from "#/ui/index.ts";

import { RevealLog } from "./reveal-log.ts";

/** @hime5 aredoko-desktop.reveal-log-button.label */
const LABEL = "ログを表示";

/** @hime5 aredoko-desktop.reveal-log-button.message */
const RevealMessage = UiSchema.TaggedEnum({ PressedReveal: {} });

/** @stability experimental */
export const RevealLogButton = Html.component({
  name: "RevealLogButton",
  model: Schema.Struct({}),
  message: RevealMessage,
}).make({
  init: () => ({}),
  update: { PressedReveal: (step) => step.run(RevealLog.make()) },
  view: (html) =>
    Button(html, {
      element: html.button
        .class("button", "button-outline", "button-sm")
        .children(Icon(html, FileText), LABEL),
      onPress: RevealMessage.PressedReveal(),
    }),
});
