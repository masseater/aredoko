import { appServer } from "@r_masseater/local-rpc-server";
import { aredokoRpcs } from "aredoko-protocol";
import { Effect, Layer } from "effect";
import type { Option } from "effect";
import { FetchHttpClient } from "effect/http";

import { databaseLayer } from "#/database/index.ts";
import { blmLayer, libraryLayer } from "#/scan-library/index.ts";
import { Settings } from "#/settings/index.ts";

import { embedderLayer } from "./embedder-layer.ts";
import { handlersLayer } from "./handlers.ts";

/** @hime5 aredoko-server.serve.answers-layer */
const answersLayer = handlersLayer.pipe(
  Layer.provide(libraryLayer),
  Layer.provide(blmLayer),
  Layer.provide(embedderLayer),
  Layer.provide(databaseLayer),
  Layer.provide(FetchHttpClient.layer),
);

/** @internal */
export const serve = Effect.fn(function* serve(parentPid: Option.Option<string>) {
  const { dataDirectory: directory } = yield* Settings;
  yield* appServer({ rpcs: aredokoRpcs(), directory, parentPid })(answersLayer);
});
