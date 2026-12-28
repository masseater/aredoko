import type { packageSchema } from "aredoko-protocol";
import { Array as Arr, Option, pipe } from "effect";

type Package = ReturnType<typeof packageSchema>["Type"];

export const packageOf = (
  packages: Option.Option<readonly Package[]>,
  id: number,
): Option.Option<Package> =>
  pipe(packages, Option.flatMap(Arr.findFirst((candidate) => candidate.id === id)));
