import { assetKindSchema, packageKindSchema } from "aredoko-protocol";
import type { searchResultSchema } from "aredoko-protocol";
import { Array, Effect, HashMap, Option, Schema, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { ASSET_ORDER, EMBEDDING } from "#/database/index.ts";
import { decodeRows, ids as decodeIds } from "#/sql/index.ts";

/** @hime5 aredoko-server.result-row.result-row */
const ResultRow = Schema.Struct({
  id: Schema.Int,
  guid: Schema.String,
  pathname: Schema.String,
  kind: assetKindSchema(),
  package_id: Schema.Int,
  package_name: Schema.String,
  package_kind: packageKindSchema(),
  images: Schema.Int,
  pending: Schema.Int,
  file: Schema.NullOr(Schema.String),
});

/** @hime5 aredoko-server.result-row.count-row */
const CountRow = Schema.Struct({ total: Schema.Int });

/** @hime5 aredoko-server.result-row.scope */
export interface Scope {
  readonly packageId: number | null;
  readonly kinds: readonly string[];
}

/** @hime5 aredoko-server.result-row.no-assets */
const NO_ASSETS = 0;

/** @hime5 aredoko-server.result-row.no-score */
const NO_SCORE = 0;

/** @hime5 aredoko-server.result-row.no-images */
const NO_IMAGES = 0;

/** @hime5 aredoko-server.result-row.no-scores */
const NO_SCORES = HashMap.empty<number, number>();

type ResultRecord = typeof ResultRow.Type;

/** @internal */
export const scopeOf = Effect.fn(function* scopeClause({ packageId, kinds }: Scope) {
  const sql = yield* SqlClient.SqlClient;
  const ofKinds = Array.match(kinds, {
    onEmpty: () => sql`1 = 1`,
    onNonEmpty: (nonEmpty) => sql.in("a.kind", nonEmpty),
  });
  return sql`(${packageId} is null or a.package_id = ${packageId}) and ${ofKinds}`;
});

/** @internal */
export const scopedPage = Effect.fn(function* selectScopedPage({
  scope,
  offset,
  limit,
}: {
  readonly scope: Scope;
  readonly offset: number;
  readonly limit: number;
}) {
  const sql = yield* SqlClient.SqlClient;
  const inScope = yield* scopeOf(scope);
  const page = yield* decodeIds(
    sql`select a.id from assets a where ${inScope}
      order by ${sql.literal(ASSET_ORDER)}
      limit ${limit} offset ${offset}`,
  );
  const [counted = { total: NO_ASSETS }] = yield* decodeRows(CountRow)(
    sql`select count(*) as total from assets a where ${inScope}`,
  );
  return { ids: page, total: counted.total };
});

const rowsOf = Effect.fn(function* selectRows(ids: readonly number[], scope: Scope) {
  const sql = yield* SqlClient.SqlClient;
  const inScope = yield* scopeOf(scope);
  return yield* Array.match(ids, {
    onEmpty: () => Effect.succeed<readonly ResultRecord[]>([]),
    onNonEmpty: (nonEmpty) =>
      decodeRows(ResultRow)(
        sql`select a.id, a.guid, a.pathname, a.kind, a.package_id, p.name as package_name,
          p.kind as package_kind, a.file,
          (select count(*) from images i where i.asset_id = a.id) as images,
          (select count(*) from images i where i.asset_id = a.id and i.embedded = ${EMBEDDING.pending}) as pending
          from assets a join packages p on p.id = a.package_id
          where ${sql.in("a.id", nonEmpty)} and ${inScope}`,
      ),
  });
});

/** @internal */
export const rowsInOrder = Effect.fn(function* selectRowsInOrder(
  ids: readonly number[],
  scope: Scope,
) {
  const rows = yield* rowsOf(ids, scope);
  const byId = HashMap.fromIterable(
    pipe(
      rows,
      Array.map((row) => [row.id, row] as const),
    ),
  );
  return pipe(
    ids,
    Array.map((id) => HashMap.get(byId, id)),
    Array.getSomes,
  );
});

export const resultOf =
  (scores: HashMap.HashMap<number, number>) =>
  (row: typeof ResultRow.Type): ReturnType<typeof searchResultSchema>["Type"] => ({
    assetId: row.id,
    guid: row.guid,
    pathname: row.pathname,
    kind: row.kind,
    packageId: row.package_id,
    packageName: row.package_name,
    packageKind: row.package_kind,
    score: pipe(
      HashMap.get(scores, row.id),
      Option.getOrElse(() => NO_SCORE),
    ),
    hasPreview: row.images > NO_IMAGES,
    analyzing: row.pending > NO_IMAGES,
    file: row.file,
  });

/** @internal */
export const unscored = resultOf(NO_SCORES);
