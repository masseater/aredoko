import { AssetKind, pathPartsOf } from "aredoko-protocol";
import { Array, String, pipe } from "effect";

import { hasExtension } from "./file-name.ts";
import { kindOf } from "./kind.ts";

const LOOSE_KINDS = [
  AssetKind.enums.texture,
  AssetKind.enums.model,
  AssetKind.enums.audio,
] as const;

/** @hime5 aredoko-server.loose.companion-extensions */
const COMPANION_EXTENSIONS = [".mtl", ".bin"] as const;

/** @hime5 aredoko-server.loose.hidden */
const HIDDEN = ".";

const isHidden = (name: string): boolean =>
  pipe(
    pathPartsOf(name),
    Array.some((part) => pipe(part, String.startsWith(HIDDEN))),
  );

export const isLoose = (name: string): boolean =>
  pipe(
    LOOSE_KINDS,
    Array.some((kind) => kind === kindOf(name)),
  ) && !isHidden(name);

const hasCompanionExtension = hasExtension(...COMPANION_EXTENSIONS);

export const isCompanion = (name: string): boolean =>
  hasCompanionExtension(name) && !isHidden(name);
