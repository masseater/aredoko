import { Worker } from "node:worker_threads";

import { layer as nodeWorker } from "@effect/platform-node/NodeWorker";
import { Effect, Layer } from "effect";

import { workerEmbedderLayer } from "#/embedding/index.ts";
import { Settings } from "#/settings/index.ts";

/**
 * @hime5 aredoko-server.embedder-layer.embedder-layer
 * @internal
 */
export const embedderLayer = Layer.unwrap(
  Effect.gen(function* embedderWorker() {
    const { embedderWorker: url } = yield* Settings;
    return workerEmbedderLayer.pipe(Layer.provide(nodeWorker(() => new Worker(url))));
  }),
);
