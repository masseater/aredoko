import { assetKindSchema, looseExtensions, fileNameOf } from "aredoko-protocol";
import { Array, Option, Record, String, pipe } from "effect";

export type AssetKind = ReturnType<typeof assetKindSchema>["Type"];

/** @hime5 aredoko-server.kind.next-offset */
const NEXT = 1;

/** @hime5 aredoko-server.kind.extensions */
const EXTENSIONS = {
  ...looseExtensions(),
  material: ["mat"],
  prefab: ["prefab"],
  shader: ["shader", "cginc", "hlsl", "shadergraph", "compute"],
  animation: ["anim", "controller", "overridecontroller", "mask"],
  scene: ["unity"],
  script: ["cs", "asmdef", "dll"],
} as const satisfies Readonly<Record<Exclude<AssetKind, "other">, readonly string[]>>;

const extensionOf = (pathname: string): Option.Option<string> => {
  const name = fileNameOf(pathname);
  return pipe(
    String.lastIndexOf(".")(name),
    Option.map((index) => String.slice(index + NEXT)(name)),
    Option.filter(String.isNonEmpty),
  );
};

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
    Option.match({
      onNone: (): AssetKind => assetKindSchema().enums.other,
      onSome: ([kind]) => kind,
    }),
  );
