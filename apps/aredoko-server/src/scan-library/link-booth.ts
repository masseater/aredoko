import type { boothItemSchema } from "aredoko-protocol";
import { Array, Effect, Option, Schema, pipe } from "effect";
import { SqlClient } from "effect/sql";

import { kindOf, searchableText } from "#/package/index.ts";
import { decodeRows } from "#/sql/index.ts";

import { embedTexts } from "./embed-texts.ts";
import { labelOf } from "./name.ts";
import { encodeBooth } from "./package-row.ts";

/** @hime5 aredoko-server.link-booth.asset-path-row */
const AssetPathRow = Schema.Struct({
  id: Schema.Int,
  pathname: Schema.String,
  name: Schema.String,
  text: Schema.String,
});

type AssetPath = typeof AssetPathRow.Type;

/** @hime5 aredoko-server.link-booth.relabeled */
interface Relabeled {
  readonly id: number;
  readonly text: string;
}

const relabeledWith =
  (item: ReturnType<typeof boothItemSchema>["Type"]) =>
  ({ id, pathname, name, text: stored }: AssetPath): Option.Option<Relabeled> => {
    const packageName = labelOf({ name, booth: Option.some(item) });
    const text = searchableText({ pathname, kind: kindOf(pathname), packageName });
    return Option.liftPredicate({ id, text }, () => text !== stored);
  };

const retext = Effect.fn(function* retextAsset({ id, text }: Relabeled) {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`update assets set text = ${text} where id = ${id}`;
  yield* sql`delete from text_vectors where rowid = cast(${id} as integer)`;
});

/** @internal */
export const linkBooth = Effect.fn(function* linkBoothItem({
  packageId,
  item,
}: {
  readonly packageId: number;
  readonly item: ReturnType<typeof boothItemSchema>["Type"];
}) {
  const sql = yield* SqlClient.SqlClient;
  const stored = yield* encodeBooth(item);
  const rows = yield* decodeRows(AssetPathRow)(
    sql`select a.id, a.pathname, p.name, a.text from assets a
      join packages p on p.id = a.package_id
      where a.package_id = ${packageId}`,
  );
  const retexted = pipe(rows, Array.map(relabeledWith(item)), Array.getSomes, (items) =>
    Effect.forEach(items, retext, { concurrency: 1 }),
  );
  yield* sql.withTransaction(
    Effect.andThen(
      sql`update packages set booth_item_id = ${item.id}, booth_item = ${stored}
        where id = ${packageId}`,
      retexted,
    ),
  );
  yield* embedTexts(Option.some(packageId));
});
