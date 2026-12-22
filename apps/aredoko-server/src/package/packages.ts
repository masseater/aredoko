import { boothItemSchema, packageKindSchema, summarySchema } from "aredoko-protocol";
import type { packageSchema } from "aredoko-protocol";
import { Array, Effect, Option, Record, Schema, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { decodeRows } from "#/sql/index.ts";

import { StoredSummary } from "./summary.ts";

/** @hime5 aredoko-server.packages.package-row */
const PackageRow = Schema.Struct({
  id: Schema.Int,
  kind: packageKindSchema(),
  path: Schema.String,
  name: Schema.String,
  assets: Schema.Int,
  summary: Schema.fromJsonString(StoredSummary),
  booth_item: boothItemSchema().pipe(Schema.fromJsonString, Schema.NullOr),
});

const decodeSummary = Schema.decodeUnknownEffect(summarySchema());

const countsOf = (counts: Readonly<Record<string, number>>): readonly unknown[] =>
  pipe(
    Record.toEntries(counts),
    Array.map(([kind, count]) => ({ kind, count })),
  );

const toPackage = (
  row: typeof PackageRow.Type,
): Effect.Effect<ReturnType<typeof packageSchema>["Type"], Schema.SchemaError> =>
  pipe(
    decodeSummary({ ...row.summary, counts: countsOf(row.summary.counts) }),
    Effect.map((summary) => ({
      id: row.id,
      kind: row.kind,
      path: row.path,
      name: row.name,
      assets: row.assets,
      summary,
      booth: row.booth_item,
    })),
  );

/** @internal */
export const packagesWhere = Effect.fn(function* selectPackages(id: Option.Option<number>) {
  const sql = yield* SqlClient.SqlClient;
  const filter = Option.getOrNull(id);
  const rows = yield* decodeRows(PackageRow)(
    sql`select p.id, p.kind, p.path, p.name, p.summary, p.booth_item,
        (select count(*) from assets a where a.package_id = p.id) as assets
        from packages p
        where ${filter} is null or p.id = ${filter}
        order by p.name`,
  );
  return yield* Effect.forEach(rows, toPackage, { concurrency: 1 });
});
