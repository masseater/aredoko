import { socketProtocolLayer } from "@r_masseater/masseater-utils/local-server";
import { Context, Layer } from "effect";
import { RpcClient } from "effect/rpc";

import { AredokoRpcs } from "#/features/serve-catalog/model/aredoko-rpcs.ts";

/** @internal */
export class AredokoClient extends Context.Service<AredokoClient>()(
  "aredoko-protocol/features/serve-catalog/api/client/AredokoClient",
  {
    make: RpcClient.make(AredokoRpcs),
  },
) {}

/** @internal */
export const aredokoClientLayer = Layer.effect(AredokoClient, AredokoClient.make).pipe(
  Layer.provide(socketProtocolLayer),
);
