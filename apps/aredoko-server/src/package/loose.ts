import { looseExtensions, pathPartsOf } from "aredoko-protocol";
import { Array, Record, String, pipe } from "effect";

import { hasExtension } from "./file-name.ts";
import type { AssetKind } from "./kind.ts";
import { kindOf } from "./kind.ts";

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
  pipe(looseExtensions(), Record.keys, Array.contains<AssetKind>(kindOf(name))) && !isHidden(name);

const hasCompanionExtension = hasExtension(...COMPANION_EXTENSIONS);

export const isCompanion = (name: string): boolean =>
  hasCompanionExtension(name) && !isHidden(name);
