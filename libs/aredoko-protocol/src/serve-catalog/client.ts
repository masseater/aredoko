import { socketProtocolLayer } from "@r_masseater/masseater-utils/local-server";
import { Context, Layer } from "effect";
import { RpcClient } from "effect/rpc";

import { AredokoRpcs } from "#/serve-catalog/aredoko-rpcs.ts";

/** @internal */
export class AredokoClient extends Context.Service<AredokoClient>()(
  "aredoko-protocol/serve-catalog/client/AredokoClient",
  {
    make: RpcClient.make(AredokoRpcs),
  },
) {}

/**
 * @hime5 aredoko-protocol.client.aredoko-client-layer
 * @internal
 */
export const aredokoClientLayer = Layer.effect(AredokoClient, AredokoClient.make).pipe(
  Layer.provide(socketProtocolLayer),
);
