import { expect, layer } from "@effect/vitest";
import { Array, Effect, MutableRef, String, Tracer, pipe } from "effect";

import { ASSET_ORDER, EMBEDDING } from "#/shared/database/index.ts";
import { Embedder } from "#/shared/embedding/index.ts";

import { embedImages } from "./embed-images.ts";
import {
  addImages,
  addPackage,
  embedderOf,
  imageStates,
  indexInTemporaryFolder,
} from "./library.test.support.ts";

const GOOD = 1;
const NONE = 0;
const FIRST = 0;
const ONE_BATCH = 8;
const FOUR_BATCHES = 32;
const QUERY_TEXT = "db.query.text";

const { done: DONE } = EMBEDDING;

const png = (kind: number): Uint8Array => new Uint8Array([kind]);

const embed = embedImages(() => Effect.void);

const orderedSelectsIn = Effect.fn("orderedSelectsIn")(function* countOrderedSelects<
  Failure,
  Requirements,
>(run: Effect.Effect<void, Failure, Requirements>) {
  const spans = MutableRef.make<readonly Tracer.NativeSpan[]>([]);
  const tracer = Tracer.make({
    span: (options) => {
      const span = new Tracer.NativeSpan(options);
      MutableRef.update(spans, Array.append(span));
      return span;
    },
  });
  yield* Effect.withTracer(run, tracer);
  return pipe(
    MutableRef.get(spans),
    Array.filter((span) =>
      pipe(globalThis.String(span.attributes.get(QUERY_TEXT)), String.includes(ASSET_ORDER)),
    ),
    Array.length,
  );
});

layer(indexInTemporaryFolder, { excludeTestServices: true })(
  "embedImages over several batches",
  (it) => {
    it.effect("未処理の画像を並べ直す回数がバッチの数で増えない", () =>
      Effect.gen(function* selectsOncePerRun() {
        const packageId = yield* addPackage;
        const run = embed.pipe(Effect.provideService(Embedder, embedderOf({})));
        yield* addImages({
          packageId,
          offset: FIRST,
          pngs: Array.makeBy(ONE_BATCH, () => png(GOOD)),
        });
        const single = yield* orderedSelectsIn(run);
        yield* addImages({
          packageId,
          offset: ONE_BATCH,
          pngs: Array.makeBy(FOUR_BATCHES, () => png(GOOD)),
        });
        const several = yield* orderedSelectsIn(run);

        expect(single).toBeGreaterThan(NONE);
        expect(several).toBe(single);

        const states = yield* imageStates;

        expect(states).toStrictEqual(Array.makeBy(ONE_BATCH + FOUR_BATCHES, () => DONE));
      }),
    );
  },
);
