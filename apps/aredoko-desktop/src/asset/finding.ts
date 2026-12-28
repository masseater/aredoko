import { assetKindSchema, searchResultSchema } from "aredoko-protocol";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { Component, UiSchema } from "effect/ui";

/** @hime5 aredoko-desktop.finding.finding */
const FindingSchema = Schema.Struct({
  draft: Schema.String,
  query: Schema.String,
  kinds: Schema.Array(assetKindSchema()),
  selected: Schema.Option(searchResultSchema()),
  othersShown: Schema.Boolean,
  packageId: Schema.Option(Schema.Int),
});

type Found = typeof FindingSchema.Type;

/**
 * @hime5 aredoko-desktop.finding.message
 * @stability experimental
 */
export const FindingMessage = UiSchema.TaggedEnum({
  EditedDraft: { draft: Schema.String },
  SubmittedDraft: {},
  ClearedSearch: {},
  ToggledKind: { kind: assetKindSchema() },
  SelectedResult: { result: searchResultSchema() },
  ShowedOthers: {},
  PickedPackage: { packageId: Schema.Option(Schema.Int) },
  ShowedPackage: { packageId: Schema.Int },
});

const searchingFor = (query: string): Pick<Found, "query" | "selected" | "othersShown"> => ({
  query,
  selected: Option.none(),
  othersShown: false,
});

const cleared = (): Pick<Found, "draft" | "query" | "selected" | "othersShown"> => ({
  draft: "",
  ...searchingFor(""),
});

const toggled = (
  kinds: Found["kinds"],
  kind: Found["kinds"][number],
): Readonly<{ kinds: Found["kinds"] }> => {
  if (Arr.contains(kinds, kind)) {
    return {
      kinds: pipe(
        kinds,
        Arr.filter((current) => current !== kind),
      ),
    };
  }
  return { kinds: Arr.append(kinds, kind) };
};

/**
 * @hime5 aredoko-desktop.finding.finding-provider
 * @stability experimental
 */
export const Finding = Component.define({
  name: "Finding",
  model: FindingSchema,
  message: FindingMessage,
  shares: {
    value: ({ model }) => model,
    receives: [
      "EditedDraft",
      "SubmittedDraft",
      "ClearedSearch",
      "ToggledKind",
      "SelectedResult",
      "ShowedOthers",
      "PickedPackage",
      "ShowedPackage",
    ],
  },
}).make({
  init: () => ({ ...cleared(), kinds: [], packageId: Option.none() }),
  update: {
    EditedDraft: (step, { draft }) => step.evolve({ draft }),
    SubmittedDraft: (step) => step.evolve(searchingFor(step.model.draft)),
    ClearedSearch: (step) => step.evolve(cleared()),
    ToggledKind: (step, { kind }) => step.evolve(toggled(step.model.kinds, kind)),
    SelectedResult: (step, { result }) => step.evolve({ selected: Option.some(result) }),
    ShowedOthers: (step) => step.evolve({ othersShown: true }),
    PickedPackage: (step, { packageId }) => step.evolve({ packageId }),
    ShowedPackage: (step, { packageId }) =>
      step.evolve({ ...cleared(), packageId: Option.some(packageId) }),
  },
});
