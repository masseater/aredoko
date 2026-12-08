import { layer as nodeWorkerRunner } from "@effect/platform-node/NodeWorkerRunner";
import { runMain } from "@r_masseater/masseater-utils/node-main";
import { Effect, Layer } from "effect";
import { RpcServer, RpcWorker } from "effect/rpc";

import { Embedder, EmbedderRpcs, WorkerSettings, localEmbedderLayer } from "#/embedding/index.ts";

/** @hime5 aredoko-server.embedder-worker.handlers-layer */
const handlersLayer = EmbedderRpcs.toLayer(
  Effect.gen(function* handlers() {
    const embedder = yield* Embedder;
    return EmbedderRpcs.of({
      Device: () => Effect.succeed(embedder.device),
      EmbedQuery: ({ query }) => embedder.embedQuery(query),
      EmbedDocuments: ({ texts }) => embedder.embedDocuments(texts),
      EmbedImages: ({ pngs }) => embedder.embedImages(pngs),
    });
  }),
);

/** @hime5 aredoko-server.embedder-worker.embedder-layer */
const embedderLayer = WorkerSettings.pipe(
  RpcWorker.initialMessage,
  Effect.map(({ modelDirectory }) => localEmbedderLayer(modelDirectory)),
  Effect.orDie,
  Layer.unwrap,
);

/** @hime5 aredoko-server.embedder-worker.worker-layer */
const workerLayer = RpcServer.layer(EmbedderRpcs).pipe(
  Layer.provide(handlersLayer),
  Layer.provide(embedderLayer),
  Layer.provide(RpcServer.layerProtocolWorkerRunner),
  Layer.provide(nodeWorkerRunner),
);

workerLayer.pipe(Layer.launch, runMain("aredoko-embedder"));
