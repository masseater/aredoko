import { Button } from "@r_masseater/dorvelin";
import { Effect, Option, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { FilePlus } from "lucide";

import { Icon } from "#/ui/index.ts";

import { Imports, ImportsMessage, LastImportSchema } from "./imports.ts";
import { pickFiles } from "./pickers.ts";

/** @hime5 aredoko-desktop.pick-files-button.label */
const LABEL = "ファイルを取り込む";

/** @hime5 aredoko-desktop.pick-files-button.message */
const PickMessage = UiSchema.TaggedEnum({
  PressedPick: {},
  PickedFiles: { paths: Schema.Array(Schema.String) },
});

/** @hime5 aredoko-desktop.pick-files-button.pick-files */
const PickFiles = Command.make("PickFiles", {}, () =>
  pickFiles.pipe(
    Effect.map(
      Option.match({
        onNone: () => Component.noop,
        onSome: (paths) => PickMessage.PickedFiles({ paths }),
      }),
    ),
  ),
);

/** @stability experimental */
export const PickFilesButton = Html.component({
  name: "PickFilesButton",
  model: Schema.Struct({}),
  message: PickMessage,
  reads: { last: Imports },
}).make({
  init: () => ({}),
  update: {
    PressedPick: (step) => step.run(PickFiles.make()),
    PickedFiles: (step, { paths }) => step.send(Imports, ImportsMessage.GaveFiles({ paths })),
  },
  view: (html) =>
    Button(html, {
      element: html.button.class("button", "button-outline").children(Icon(html, FilePlus), LABEL),
      props: {
        disabled: html.isRunning(PickFiles) || LastImportSchema.guards.Importing(html.reads.last),
      },
      onPress: PickMessage.PressedPick(),
    }),
});
