import type { boothItemSchema } from "aredoko-protocol";
import { Array, Effect, Option, Schema, String as Str, pipe } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";

/** @hime5 aredoko-server.booth.host */
const BOOTH_HOST = "booth.pm";

/** @hime5 aredoko-server.booth.subdomain-suffix */
const BOOTH_SUBDOMAIN_SUFFIX = ".booth.pm";

/** @hime5 aredoko-server.booth.items-segment */
const ITEMS_SEGMENT = "items";

/** @hime5 aredoko-server.booth.direct-segments */
const DIRECT_SEGMENTS = 2;

/** @hime5 aredoko-server.booth.localized-segments */
const LOCALIZED_SEGMENTS = 3;

/** @hime5 aredoko-server.booth.item-json */
const ItemJson = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  price: Schema.String,
  url: Schema.String,
  shop: Schema.Struct({ name: Schema.String }),
  tags: Schema.Array(Schema.Struct({ name: Schema.String })),
});

const taggedError = Schema.TaggedError;

class InvalidBoothUrl extends taggedError<InvalidBoothUrl, { readonly brand: unique symbol }>()(
  "InvalidBoothUrl",
  { url: Schema.String },
) {}

export const itemUrl = (id: number | string): string =>
  `https://booth.pm/ja/items/${id.toString()}`;

const isBoothHost = (hostname: string): boolean =>
  hostname === BOOTH_HOST || Str.endsWith(BOOTH_SUBDOMAIN_SUFFIX)(hostname);

const isLocaleSegment = (segment: string): boolean =>
  Str.isNonEmpty(segment) &&
  Array.every(Str.split(segment, ""), (ch) => (ch >= "a" && ch <= "z") || ch === "-");

const isDigits = (segment: string): boolean =>
  Str.isNonEmpty(segment) && Array.every(Str.split(segment, ""), (ch) => ch >= "0" && ch <= "9");

const matchItem = (head: string, id: string): Option.Option<string> => {
  if (head === ITEMS_SEGMENT && isDigits(id)) {
    return Option.some(id);
  }
  return Option.none();
};

const itemIdFromSegments = (segments: readonly string[]): Option.Option<string> => {
  if (segments.length === DIRECT_SEGMENTS) {
    const [head = "", id = ""] = segments;
    return matchItem(head, id);
  }
  if (segments.length === LOCALIZED_SEGMENTS) {
    const [locale = "", head = "", id = ""] = segments;
    if (isLocaleSegment(locale)) {
      return matchItem(head, id);
    }
  }
  return Option.none();
};

const itemIdOf = (raw: string): Option.Option<string> => {
  if (!URL.canParse(raw)) {
    return Option.none();
  }
  const parsed = new URL(raw);
  if (!isBoothHost(parsed.hostname)) {
    return Option.none();
  }
  const segments = pipe(parsed.pathname, Str.split("/"), Array.filter(Str.isNonEmpty));
  return itemIdFromSegments(segments);
};

/** @internal */
export const fetchItem = Effect.fn(function* fetchBoothItem(url: string) {
  const id = yield* pipe(
    itemIdOf(url),
    Effect.fromOption,
    Effect.mapError(() => InvalidBoothUrl.make({ url })),
  );
  const client = yield* HttpClient.HttpClient;
  const response = yield* client.get(`${itemUrl(id)}.json`);
  const item = yield* HttpClientResponse.schemaBodyJson(ItemJson)(response);
  return {
    id: item.id,
    url: item.url,
    name: item.name,
    shop: item.shop.name,
    price: item.price,
    tags: pipe(
      item.tags,
      Array.map(({ name }) => name),
    ),
  } satisfies ReturnType<typeof boothItemSchema>["Type"];
});
