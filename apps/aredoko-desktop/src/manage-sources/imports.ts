import { Number as Num, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";

import { ImportFiles } from "./import-files.ts";

/** @hime5 aredoko-desktop.imports.first-turn */
const FIRST_TURN = 0;

/**
 * @hime5 aredoko-desktop.imports.last-import
 * @stability experimental
 */
export const LastImportSchema = UiSchema.TaggedEnum({
  NotYet: {},
  Importing: {},
  Placed: { packages: Schema.Int },
  Failed: { message: Schema.String },
});

/**
 * @hime5 aredoko-desktop.imports.message
 * @stability experimental
 */
export const ImportsMessage = UiSchema.TaggedEnum({
  GaveFiles: { paths: Schema.Array(Schema.String) },
  EndedImport: { turn: Schema.Int, last: LastImportSchema },
});

/**
 * @hime5 aredoko-desktop.imports.imports
 * @stability experimental
 */
export const Imports = Component.define({
  name: "Imports",
  model: Schema.Struct({ turn: Schema.Int, last: LastImportSchema }),
  message: ImportsMessage,
  shares: { value: ({ model }) => model.last, receives: ["GaveFiles"] },
}).make({
  init: () => ({ turn: FIRST_TURN, last: LastImportSchema.NotYet() }),
  update: {
    GaveFiles: (step, { paths }) => {
      const turn = Num.increment(step.model.turn);
      const ended = (last: typeof LastImportSchema.Type): typeof ImportsMessage.Type =>
        ImportsMessage.EndedImport({ turn, last });
      return step.evolve({ turn, last: LastImportSchema.Importing() }).run(
        ImportFiles.make({ paths }).pipe(
          Command.match({
            onSuccess: (packages) => ended(LastImportSchema.Placed({ packages })),
            onFailure: ({ message }) => ended(LastImportSchema.Failed({ message })),
          }),
          Command.afterRefetch("Infinity"),
        ),
      );
    },
    EndedImport: (step, { turn, last }) => {
      if (turn !== step.model.turn) {
        return step.model;
      }
      return step.evolve({ last });
    },
  },
});
