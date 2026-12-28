import { endpointContract } from "@r_masseater/local-rpc-server/client";
import { Array, Option, Record, SchemaAST, pipe } from "effect";
import type { Schema } from "effect";

import { aredokoRpcs, rpcCauseReasonSchema, rpcRequestSchema, rpcResponseSchema } from "./index.ts";

/** @hime5 aredoko-protocol.csharp-protocol.empty */
const EMPTY = "Empty";

/** @hime5 aredoko-protocol.csharp-protocol.requests */
const requests = Array.fromIterable(aredokoRpcs().requests);

const isWritten = (schema: Schema.Top): boolean => !SchemaAST.isVoid(schema.ast);

/** @hime5 aredoko-protocol.csharp-protocol.types */
export const types: Readonly<Record<string, Schema.Top>> = pipe(
  requests,
  Array.flatMap(([tag, rpc]): readonly (readonly [string, Schema.Top])[] => [
    [`${tag}Payload`, rpc.payloadSchema],
    [`${tag}Success`, rpc.successSchema],
    [`${tag}Error`, rpc.errorSchema],
  ]),
  Array.appendAll([
    ["EndpointFileContent", endpointContract().schema],
    ["WireRequest", rpcRequestSchema()],
    ["WireResponse", rpcResponseSchema()],
    ["WireCauseReason", rpcCauseReasonSchema()],
  ] as const),
  Record.fromEntries,
  Record.filter(isWritten),
);

export const declarations = (nameOf: (type: string) => string): readonly string[] => {
  const typeOf = (type: string): string =>
    pipe(
      Record.get(types, type),
      Option.match({ onNone: () => EMPTY, onSome: () => nameOf(type) }),
    );
  return [
    "public sealed class Rpc<TPayload, TSuccess, TError>",
    "{",
    "    internal Rpc(string method)",
    "    {",
    "        Method = method;",
    "    }",
    "",
    "    public string Method { get; }",
    "}",
    "",
    `public sealed class ${EMPTY}`,
    "{",
    "}",
    "",
    "public static class AredokoRpcs",
    "{",
    ...pipe(
      requests,
      Array.map(([tag]) => {
        const type = `Rpc<${typeOf(`${tag}Payload`)}, ${typeOf(`${tag}Success`)}, ${typeOf(`${tag}Error`)}>`;
        return `    public static readonly ${type} ${tag} = new ${type}("${tag}");`;
      }),
    ),
    "}",
  ];
};
