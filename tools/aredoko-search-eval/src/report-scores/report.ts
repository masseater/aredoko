import { Array, Console, Effect, FileSystem, Number, Option, Record, Schema, pipe } from "effect";

import type { Scores } from "#/score/index.ts";

/** @hime5 aredoko-search-eval.report.baseline-file */
const BASELINE_FILE = "fixtures/baseline.json";

/** @hime5 aredoko-search-eval.report.report-directory */
const REPORT_DIRECTORY = "report";

/** @hime5 aredoko-search-eval.report.report-file */
const REPORT_FILE = `${REPORT_DIRECTORY}/latest.json`;

/** @hime5 aredoko-search-eval.report.percent */
const PERCENT = 100;

/** @hime5 aredoko-search-eval.report.digits */
const DIGITS = 1;

/** @hime5 aredoko-search-eval.report.zero */
const ZERO = 0;

/** @hime5 aredoko-search-eval.report.indent */
const INDENT = 2;

/** @hime5 aredoko-search-eval.report.query-score */
const QueryScore = Schema.Struct({
  query: Schema.String,
  rank: Schema.Int,
  top: Schema.Array(Schema.String),
});

/** @hime5 aredoko-search-eval.report.scores-schema */
const ScoresSchema = Schema.Struct({
  hitAt1: Schema.Finite,
  hitAt5: Schema.Finite,
  hitAt10: Schema.Finite,
  mrr: Schema.Finite,
  queries: Schema.Array(QueryScore),
});

/** @hime5 aredoko-search-eval.report.report */
const Report = Schema.Record(Schema.String, ScoresSchema);

/** @hime5 aredoko-search-eval.report.report-json */
const ReportJson = Schema.fromJsonString(Report);

/** @hime5 aredoko-search-eval.report.report-value */
export type ReportValue = Readonly<Record<string, Scores>>;

/** @hime5 aredoko-search-eval.report.metrics */
const METRICS = ["hitAt1", "hitAt5", "hitAt10", "mrr"] as const;

type Metric = (typeof METRICS)[number];

/** @hime5 aredoko-search-eval.report.line */
interface Line {
  readonly condition: string;
  readonly metric: Metric;
  readonly now: Scores;
  readonly before: Option.Option<Scores>;
}

const percent = (value: number): string => (value * PERCENT).toFixed(DIGITS);

const signed = (value: number): string => {
  if (value > ZERO) {
    return `+${percent(value)}`;
  }
  return percent(value);
};

const lineOf = ({ condition, metric, now, before }: Line): string =>
  pipe(
    before,
    Option.match({
      onNone: () => `${condition}\t${metric}\t${percent(now[metric])}`,
      onSome: (previous) =>
        `${condition}\t${metric}\t${percent(previous[metric])} → ${percent(now[metric])} (${signed(Number.subtract(now[metric], previous[metric]))})`,
    }),
  );

/** @hime5 aredoko-search-eval.report.read-baseline */
const readBaseline = Effect.gen(function* readBaseline() {
  const fileSystem = yield* FileSystem.FileSystem;
  if (!(yield* fileSystem.exists(BASELINE_FILE))) {
    return Option.none<typeof Report.Type>();
  }
  const text = yield* fileSystem.readFileString(BASELINE_FILE);
  const report = yield* Schema.decodeEffect(ReportJson)(text);
  return Option.some(report);
});

const encodeReport = Schema.encodeEffect(Schema.fromJsonString(Report, { space: INDENT }));

/** @internal */
export const writeReport = Effect.fn("writeReport")(function* writeReport(
  report: ReportValue,
  updateBaseline: boolean,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const text = `${yield* encodeReport(report)}\n`;
  yield* fileSystem.makeDirectory(REPORT_DIRECTORY, { recursive: true });
  yield* fileSystem.writeFileString(REPORT_FILE, text);
  if (updateBaseline) {
    yield* fileSystem.writeFileString(BASELINE_FILE, text);
  }
});

/** @internal */
export const printComparison = Effect.fn("printComparison")(function* printComparison(
  report: ReportValue,
) {
  const baseline = yield* readBaseline;
  const lines = pipe(
    Record.toEntries(report),
    Array.flatMap(([condition, now]) =>
      pipe(
        METRICS,
        Array.map((metric) =>
          lineOf({
            condition,
            metric,
            now,
            before: pipe(
              baseline,
              Option.flatMap((previous) => Record.get(previous, condition)),
            ),
          }),
        ),
      ),
    ),
  );
  yield* Console.log(Array.join(lines, "\n"));
});
