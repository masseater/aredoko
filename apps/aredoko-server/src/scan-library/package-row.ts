import { boothItemSchema } from "aredoko-protocol";
import type { packageKindSchema } from "aredoko-protocol";
import { Array, Effect, Option, Schema, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { decodeRows, firstId } from "#/sql/index.ts";

export type StoredKind = Extract<
  ReturnType<typeof packageKindSchema>["Type"],
  "unitypackage" | "files"
>;

/** @hime5 aredoko-server.package-row.package-file */
export interface PackageFile {
  readonly sourceId: number;
  readonly path: string;
  readonly size: number;
  readonly modifiedAt: number;
}

/** @hime5 aredoko-server.package-row.stored-booth */
const StoredBooth = Schema.fromJsonString(boothItemSchema());

/** @hime5 aredoko-server.package-row.booth-row */
const BoothRow = Schema.Struct({ booth_item: Schema.NullOr(StoredBooth) });

const encode = Schema.encodeEffect(StoredBooth);

/** @internal */
export const encodeBooth = Effect.fn(function* encodeBoothItem(
  item: ReturnType<typeof boothItemSchema>["Type"],
) {
  return yield* encode(item);
});

/** @internal */
export const boothOf = Effect.fn(function* storedBooth(path: string) {
  const sql = yield* SqlClient.SqlClient;
  const rows = yield* decodeRows(BoothRow)(
    sql`select booth_item from packages where path = ${path}`,
  );
  return pipe(
    Array.head(rows),
    Option.flatMap(({ booth_item: item }) => Option.fromNullOr(item)),
  );
});

/** @internal */
export const insertPackage = Effect.fn(function* insertPackageRow({
  kind,
  file,
  name,
  summary,
  booth,
}: {
  readonly kind: StoredKind;
  readonly file: PackageFile;
  readonly name: string;
  readonly summary: string;
  readonly booth: Option.Option<ReturnType<typeof boothItemSchema>["Type"]>;
}) {
  const sql = yield* SqlClient.SqlClient;
  const boothId = pipe(
    booth,
    Option.map(({ id }) => id),
    Option.getOrNull,
  );
  const encoded = yield* pipe(booth, Option.map(encodeBooth), Effect.transposeOption);
  const boothJson = Option.getOrNull(encoded);
  yield* sql`delete from packages where path = ${file.path}`;
  return yield* firstId(
    sql`insert into packages(source_id, kind, path, name, size, modified_at, summary,
        booth_item_id, booth_item)
      values (${file.sourceId}, ${kind}, ${file.path}, ${name}, ${file.size},
        ${file.modifiedAt}, ${summary}, ${boothId}, ${boothJson})
      returning id`,
  );
});
