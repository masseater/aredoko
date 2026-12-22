import type { searchResultSchema } from "aredoko-protocol";
import { Option, pipe } from "effect";

import { usePackage } from "#/asset/index.ts";

/** @hime5 aredoko-desktop.use-result-links.result-links */
export interface ResultLinks {
  readonly file: Option.Option<string>;
  readonly revealed: Option.Option<string>;
  readonly booth: Option.Option<string>;
}

export const useResultLinks = (
  result: ReturnType<typeof searchResultSchema>["Type"],
): ResultLinks => {
  const owner = usePackage(Option.some(result.packageId));
  const file = Option.fromNullOr(result.file);
  return {
    file,
    revealed: pipe(
      file,
      Option.orElse(() =>
        pipe(
          owner,
          Option.map(({ path }) => path),
        ),
      ),
    ),
    booth: pipe(
      owner,
      Option.flatMap(({ booth }) => Option.fromNullOr(booth)),
      Option.map(({ url }) => url),
    ),
  };
};
