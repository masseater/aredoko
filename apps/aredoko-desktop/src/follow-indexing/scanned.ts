import { statusSchema } from "aredoko-protocol";
import { Array as Arr, HashSet, Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, UiSchema } from "effect/ui";

import { LoadStatus } from "#/api/index.ts";

import { RefreshAssets } from "./refresh-assets.ts";

/** @hime5 aredoko-desktop.scanned.scan */
const ScanSchema = Schema.Struct({
  scanned: Schema.HashSet(Schema.Int),
  scanning: Schema.Array(Schema.Int),
  imagesDone: Schema.Option(Schema.Int),
});

type Scan = typeof ScanSchema.Type;

/** @hime5 aredoko-desktop.scanned.message */
const ScannedMessage = UiSchema.TaggedEnum({
  ChangedStatus: { status: statusSchema() },
  LostStatus: {},
});

const scannedBy = (
  { scanned }: Scan,
  { indexing, analyzingAssetIds }: ReturnType<typeof statusSchema>["Type"],
): Scan["scanned"] => {
  if (!indexing) {
    return HashSet.empty();
  }
  return HashSet.union(scanned, HashSet.fromIterable(analyzingAssetIds));
};

export const analysisOf = (
  { scanned, scanning }: Scan,
  { assetId, analyzing }: Readonly<{ assetId: number; analyzing: boolean }>,
): Readonly<{ waiting: boolean; now: boolean }> => {
  const now = Arr.contains(scanning, assetId);
  return { waiting: analyzing && !now && !HashSet.has(scanned, assetId), now };
};

/**
 * @hime5 aredoko-desktop.scanned.scanned
 * @stability experimental
 */
export const Scanned = Component.define({
  name: "Scanned",
  model: ScanSchema,
  message: ScannedMessage,
  queries: {
    status: {
      query: LoadStatus,
      args: () => ({}),
      onChange: AsyncResult.match({
        onInitial: () => ScannedMessage.LostStatus(),
        onFailure: () => ScannedMessage.LostStatus(),
        onSuccess: ({ value }) => ScannedMessage.ChangedStatus({ status: value }),
      }),
    },
  },
  shares: { value: ({ model }) => model },
}).make({
  init: () => ({ scanned: HashSet.empty(), scanning: [], imagesDone: Option.none() }),
  update: {
    ChangedStatus: (step, { status }) => {
      const { done } = status.images;
      const next = step.evolve({
        scanned: scannedBy(step.model, status),
        scanning: status.analyzingAssetIds,
        imagesDone: Option.some(done),
      });
      if (pipe(step.model.imagesDone, Option.contains(done))) {
        return next;
      }
      return next.run(RefreshAssets.make());
    },
    LostStatus: (step) => step.evolve({ scanning: [], imagesDone: Option.none() }),
  },
});
