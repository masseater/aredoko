import { runMain } from "@r_masseater/masseater-utils/node-main";
import { Effect, Layer, Record } from "effect";
import { Command, Flag } from "effect/cli";
import { FetchHttpClient } from "effect/http";

import { CONDITIONS, libraryAssets } from "#/condition/index.ts";
import { evaluate } from "#/evaluate-search/index.ts";
import { readLibrary, readQueries } from "#/fixture/index.ts";
import { printComparison, writeReport } from "#/report-scores/index.ts";

/** @hime5 aredoko-search-eval.aredoko-search-eval-command.evaluate-all */
const evaluateAll = Effect.gen(function* evaluateAll() {
  const library = yield* readLibrary;
  const assets = libraryAssets(library);
  const queries = yield* readQueries;
  const entries = yield* Effect.forEach(
    CONDITIONS,
    (condition) =>
      evaluate(condition, assets, queries).pipe(
        Effect.map((scores) => [condition, scores] as const),
      ),
    { concurrency: 1 },
  );
  return Record.fromEntries(entries);
});

/** @hime5 aredoko-search-eval.aredoko-search-eval-command.command */
const command = Command.make(
  "search-eval",
  { updateBaseline: Flag.Boolean("update-baseline").pipe(Flag.withDefault(false)) },
  ({ updateBaseline }) =>
    Effect.gen(function* run() {
      const http = yield* Layer.build(FetchHttpClient.layer);
      const report = yield* evaluateAll.pipe(Effect.provideContext(http));
      yield* printComparison(report);
      yield* writeReport(report, updateBaseline);
    }).pipe(Effect.scoped),
);

export const runAredokoSearchEval = (): void => {
  command.pipe(Command.run({ version: "0.0.0" }), runMain("search-eval"));
};
