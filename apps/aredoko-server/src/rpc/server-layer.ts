import { EndpointDirectory, transportLayer } from "@r_masseater/masseater-utils/local-server/node";
import { AredokoRpcs } from "aredoko-protocol";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { RpcServer } from "effect/rpc";

import { databaseLayer } from "#/database/index.ts";
import { blmLayer, libraryLayer } from "#/scan-library/index.ts";
import { Settings } from "#/settings/index.ts";

import { embedderLayer } from "./embedder-layer.ts";
import { handlersLayer } from "./handlers.ts";

/** @hime5 aredoko-server.server-layer.endpoint-directory-layer */
const endpointDirectoryLayer = Layer.effect(
  EndpointDirectory,
  Settings.pipe(Effect.map(({ dataDirectory }) => dataDirectory)),
);

/** @hime5 aredoko-server.server-layer.settings-transport-layer */
const settingsTransportLayer = transportLayer.pipe(Layer.provide(endpointDirectoryLayer));

/**
 * @hime5 aredoko-server.server-layer.server-layer
 * @internal
 */
export const serverLayer = RpcServer.layer(AredokoRpcs).pipe(
  Layer.provide(handlersLayer),
  Layer.provide(libraryLayer),
  Layer.provideMerge(blmLayer),
  Layer.provide(settingsTransportLayer),
  Layer.provideMerge(embedderLayer),
  Layer.provideMerge(databaseLayer),
  Layer.provide(FetchHttpClient.layer),
);
