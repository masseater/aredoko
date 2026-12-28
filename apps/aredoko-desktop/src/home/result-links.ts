import type { packageSchema, searchResultSchema } from "aredoko-protocol";
import { Option, pipe } from "effect";

import { TargetSchema } from "#/ui/index.ts";
import type { Target } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.result-links.result-links */
type ResultLinks = Readonly<{
  file: Option.Option<Target>;
  folder: Option.Option<Target>;
  booth: Option.Option<Target>;
}>;

export const resultLinks = (
  result: ReturnType<typeof searchResultSchema>["Type"],
  owner: Option.Option<ReturnType<typeof packageSchema>["Type"]>,
): ResultLinks => {
  const file = Option.fromNullOr(result.file);
  return {
    file: pipe(
      file,
      Option.map((path) => TargetSchema.File({ path })),
    ),
    folder: pipe(
      file,
      Option.orElse(() =>
        pipe(
          owner,
          Option.map(({ path }) => path),
        ),
      ),
      Option.map((path) => TargetSchema.Folder({ path })),
    ),
    booth: pipe(
      owner,
      Option.flatMap(({ booth }) => Option.fromNullOr(booth)),
      Option.map(({ url }) => TargetSchema.Booth({ url })),
    ),
  };
};
