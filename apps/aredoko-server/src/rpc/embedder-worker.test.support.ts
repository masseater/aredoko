import { layer as nodeWorkerRunner } from "@effect/platform-node/NodeWorkerRunner";
import { runMain } from "@r_masseater/masseater-utils/node-main";
import { Array, Effect, Layer, pipe } from "effect";
import { RpcServer } from "effect/rpc";

import { EmbedderRpcs } from "#/embedding/index.ts";

/** @hime5 aredoko-server.embedder-worker-test-support.device */
const DEVICE = "test";

/** @hime5 aredoko-server.embedder-worker-test-support.vector-dimensions */
const VECTOR_DIMENSIONS = 768;

/** @hime5 aredoko-server.embedder-worker-test-support.unit */
const UNIT = 1;

/** @hime5 aredoko-server.embedder-worker-test-support.vector */
const VECTOR = Array.makeBy(VECTOR_DIMENSIONS, () => UNIT);

const vectorsFor = (inputs: readonly unknown[]): Effect.Effect<readonly (readonly number[])[]> =>
  Effect.succeed(
    pipe(
      inputs,
      Array.map(() => VECTOR),
    ),
  );

/** @hime5 aredoko-server.embedder-worker-test-support.handlers-layer */
const handlersLayer = EmbedderRpcs.toLayer(
  EmbedderRpcs.of({
    Device: () => Effect.succeed(DEVICE),
    EmbedQuery: () => Effect.succeed(VECTOR),
    EmbedDocuments: ({ texts }) => vectorsFor(texts),
    EmbedImages: ({ pngs }) => vectorsFor(pngs),
  }),
);

/** @hime5 aredoko-server.embedder-worker-test-support.worker-layer */
const workerLayer = RpcServer.layer(EmbedderRpcs).pipe(
  Layer.provide(handlersLayer),
  Layer.provide(RpcServer.layerProtocolWorkerRunner),
  Layer.provide(nodeWorkerRunner),
);

workerLayer.pipe(Layer.launch, runMain("aredoko-embedder-test"));
