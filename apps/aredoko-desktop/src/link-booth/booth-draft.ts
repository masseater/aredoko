import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";

/** @hime5 aredoko-desktop.booth-draft.no-package */
const NO_PACKAGE = 0;

/**
 * @hime5 aredoko-desktop.booth-draft.message
 * @stability experimental
 */
export const BoothDraftMessage = UiSchema.TaggedEnum({
  EditedUrl: { packageId: Schema.Int, url: Schema.String },
});

/**
 * @hime5 aredoko-desktop.booth-draft.booth-draft
 * @stability experimental
 */
export const BoothDraft = Component.define({
  name: "BoothDraft",
  model: Schema.Struct({ packageId: Schema.Int, url: Schema.String }),
  message: BoothDraftMessage,
  shares: { value: ({ model }) => model, receives: ["EditedUrl"] },
}).make({
  init: () => ({ packageId: NO_PACKAGE, url: "" }),
  update: { EditedUrl: (step, { packageId, url }) => step.evolve({ packageId, url }) },
});
