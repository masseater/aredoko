import { Button } from "@r_masseater/dorvelin";
import { Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Check, Import } from "lucide";

import { Icon } from "#/ui/index.ts";

import { ImportToUnity } from "./import-to-unity.ts";

/** @hime5 aredoko-desktop.import-to-unity-button.label */
const LABEL = "Unity に読み込む";

/** @hime5 aredoko-desktop.import-to-unity-button.sent */
const SENT = "ファイルを Unity に渡しました";

/** @hime5 aredoko-desktop.import-to-unity-button.outcome */
const OutcomeSchema = UiSchema.TaggedEnum({
  NotYet: {},
  Sent: { files: Schema.Int },
  Failed: { message: Schema.String },
});

/** @hime5 aredoko-desktop.import-to-unity-button.message */
const ImportMessage = UiSchema.TaggedEnum({
  PressedImport: {},
  SentToUnity: { files: Schema.Int },
  FailedImport: { message: Schema.String },
});

/** @stability experimental */
export const ImportToUnityButton = Html.component({
  name: "ImportToUnityButton",
  props: Schema.Struct({ assetId: Schema.Int }),
  model: Schema.Struct({ outcome: OutcomeSchema }),
  message: ImportMessage,
}).make({
  init: () => ({ outcome: OutcomeSchema.NotYet() }),
  update: {
    PressedImport: (step) => {
      const importing = ImportToUnity.make({ assetId: step.props.assetId }).pipe(
        Command.match({
          onSuccess: (files) => ImportMessage.SentToUnity({ files }),
          onFailure: ({ message }) => ImportMessage.FailedImport({ message }),
        }),
      );
      return step.evolve({ outcome: OutcomeSchema.NotYet() }).run(importing);
    },
    SentToUnity: (step, { files }) => step.evolve({ outcome: OutcomeSchema.Sent({ files }) }),
    FailedImport: (step, { message }) =>
      step.evolve({ outcome: OutcomeSchema.Failed({ message }) }),
  },
  view: (html, { outcome }) => {
    const button = html.button
      .class("button", "button-default", "at-start")
      .children(Icon(html, Import), LABEL);
    return html.div.class("stack-2").children(
      Button(html, {
        element: button,
        props: { disabled: html.isRunning(ImportToUnity) },
        onPress: ImportMessage.PressedImport(),
      }),
      OutcomeSchema.match(outcome, {
        NotYet: () => [],
        Sent: ({ files }) =>
          html.p.class("sent").children(Icon(html, Check), `${files.toString()} ${SENT}`),
        Failed: ({ message }) => html.p.class("failure").children(message),
      }),
    );
  },
});
