import { Effect, Record } from "effect";
import { Command, Flag } from "effect/cli";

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

/**
 * @hime5 aredoko-search-eval.aredoko-search-eval-command.command
 * @internal
 */
export const command = Command.make(
  "aredoko-search-eval",
  { updateBaseline: Flag.Boolean("update-baseline").pipe(Flag.withDefault(false)) },
  ({ updateBaseline }) =>
    Effect.gen(function* run() {
      const report = yield* evaluateAll;
      yield* printComparison(report);
      yield* writeReport(report, updateBaseline);
    }),
);
