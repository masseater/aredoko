import { connect } from "@r_masseater/local-rpc-server/client";
import { Context, Layer } from "effect";
import type { Effect } from "effect";
import type { RpcClient, RpcClientError } from "effect/rpc";

import { AredokoRpcs } from "#/serve-catalog/aredoko-rpcs.ts";

/** @internal */
export class AredokoClient extends Context.Service<
  AredokoClient,
  RpcClient.FromGroup<typeof AredokoRpcs, RpcClientError.RpcClientError>
>()("aredoko-protocol/serve-catalog/client/AredokoClient") {}

/** @internal */
export const aredokoClientLayer = <Failure, Requirements>(
  readEndpoint: (file: string) => Effect.Effect<string, Failure, Requirements>,
): Layer.Layer<AredokoClient, never, Requirements> =>
  Layer.effect(AredokoClient, connect(AredokoRpcs, readEndpoint));
