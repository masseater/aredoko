import { layer as nodeWorkerRunner } from "@effect/platform-node/NodeWorkerRunner";
import { start } from "@r_masseater/node-repo/command";
import { Array, Effect, Layer, pipe } from "effect";
import { Command } from "effect/cli";
import { RpcServer } from "effect/rpc";

import { EmbedderRpcs } from "#/embedding/index.ts";
import manifest from "#package.json" with { type: "json" };

/** @hime5 aredoko-server.embedder-worker-test-worklet.device */
const DEVICE = "test";

/** @hime5 aredoko-server.embedder-worker-test-worklet.vector-dimensions */
const VECTOR_DIMENSIONS = 768;

/** @hime5 aredoko-server.embedder-worker-test-worklet.unit */
const UNIT = 1;

/** @hime5 aredoko-server.embedder-worker-test-worklet.vector */
const VECTOR = Array.makeBy(VECTOR_DIMENSIONS, () => UNIT);

const vectorsFor = (inputs: readonly unknown[]): Effect.Effect<readonly (readonly number[])[]> =>
  Effect.succeed(
    pipe(
      inputs,
      Array.map(() => VECTOR),
    ),
  );

/** @hime5 aredoko-server.embedder-worker-test-worklet.handlers-layer */
const handlersLayer = EmbedderRpcs.toLayer(
  EmbedderRpcs.of({
    Device: () => Effect.succeed(DEVICE),
    EmbedQuery: () => Effect.succeed(VECTOR),
    EmbedDocuments: ({ texts }) => vectorsFor(texts),
    EmbedImages: ({ pngs }) => vectorsFor(pngs),
  }),
);

/** @hime5 aredoko-server.embedder-worker-test-worklet.worker-layer */
const workerLayer = RpcServer.layer(EmbedderRpcs).pipe(
  Layer.provide(handlersLayer),
  Layer.provide(RpcServer.layerProtocolWorkerRunner),
  Layer.provide(nodeWorkerRunner),
);

/** @hime5 aredoko-server.embedder-worker-test-worklet.command */
const command = Command.make("aredoko-embedder-test", {}, () => Layer.launch(workerLayer));

start(manifest, { command });
