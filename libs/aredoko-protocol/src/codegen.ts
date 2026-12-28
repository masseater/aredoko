import { endpointContract } from "@r_masseater/local-rpc-server/client";
import { csharp, generates, rust } from "@r_masseater/schema-bindings";
import { Record, Schema, pipe } from "effect";

import { declarations, types } from "./csharp-protocol.ts";
import { serverFlags } from "./index.ts";

/** @hime5 aredoko-protocol.codegen.csharp-output */
const CSHARP_OUTPUT = new URL(
  "../../../apps/aredoko-unity/Packages/dev.masseater.aredoko/Editor/Protocol/Protocol.g.cs",
  import.meta.url,
);

/** @hime5 aredoko-protocol.codegen.desktop */
const DESKTOP = new URL("../../../apps/aredoko-desktop/src-tauri/", import.meta.url);

/** @hime5 aredoko-protocol.codegen.tauri-config */
const TauriConfig = Schema.Struct({ default: Schema.Struct({ identifier: Schema.String }) });

/** @hime5 aredoko-protocol.codegen.tauri */
const tauri: unknown = await import(new URL("./tauri.conf.json", DESKTOP).href, {
  with: { type: "json" },
});

const { default: app } = await Schema.decodeUnknownPromise(TauriConfig)(tauri);

/** @hime5 aredoko-protocol.codegen.endpoint */
const endpoint = endpointContract();

/** @hime5 aredoko-protocol.codegen.flags */
const flags = pipe(
  serverFlags(),
  Record.mapEntries((flag, key) => [`${key}Flag`, `--${flag}`]),
);

/**
 * @hime5 aredoko-protocol.codegen.command
 * @internal
 */
export const command = generates("codegen", [
  rust({
    output: new URL("./src/protocol.rs", DESKTOP),
    types: {},
    constants: flags,
  }),
  csharp({
    output: CSHARP_OUTPUT,
    namespace: "Aredoko.Protocol",
    json: "NewtonSoft",
    types,
    constants: {
      EndpointFile: {
        Directory: app.identifier,
        Name: endpoint.file,
        Host: endpoint.host,
        TokenParameter: endpoint.tokenParameter,
      },
    },
    declarations,
  }),
]);
