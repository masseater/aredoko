import { LOOSE_EXTENSIONS } from "aredoko-protocol";
import type { AssetKind as AssetKindSchema } from "aredoko-protocol";
import { Array, Option, Record, String, pipe } from "effect";

import { capture } from "#/text/index.ts";

export type AssetKind = typeof AssetKindSchema.Type;

/** @hime5 aredoko-server.kind.extensions */
const EXTENSIONS = {
  ...LOOSE_EXTENSIONS,
  material: ["mat"],
  prefab: ["prefab"],
  shader: ["shader", "cginc", "hlsl", "shadergraph", "compute"],
  animation: ["anim", "controller", "overridecontroller", "mask"],
  scene: ["unity"],
  script: ["cs", "asmdef", "dll"],
} as const satisfies Readonly<Record<Exclude<AssetKind, "other">, readonly string[]>>;

const extensionOf = capture({ pattern: /\.(?<extension>[^./]+)$/u, name: "extension" });

export const kindOf = (pathname: string): AssetKind =>
  pipe(
    extensionOf(pathname),
    Option.map(String.toLowerCase),
    Option.flatMap((extension) =>
      pipe(
        Record.toEntries(EXTENSIONS),
        Array.findFirst(([, extensions]) => pipe(extensions, Array.contains(extension))),
      ),
    ),
    Option.match({ onNone: (): AssetKind => "other", onSome: ([kind]) => kind }),
  );
