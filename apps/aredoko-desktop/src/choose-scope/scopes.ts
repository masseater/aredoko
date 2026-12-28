import type { packageSchema } from "aredoko-protocol";
import { Array as Arr, Option, pipe } from "effect";

/** @hime5 aredoko-desktop.scopes.all */
const ALL = { value: "all", label: "すべてのパッケージ", count: "" };

export type Scope = Readonly<typeof ALL>;

export const scopesOf = (
  packages: readonly ReturnType<typeof packageSchema>["Type"][],
): readonly Scope[] =>
  pipe(
    packages,
    Arr.map(({ id, name, assets }) => ({
      value: id.toString(),
      label: name,
      count: assets.toString(),
    })),
    Arr.prepend(ALL),
  );

export const valueOf = (packageId: Option.Option<number>): string =>
  pipe(
    packageId,
    Option.map((id) => id.toString()),
    Option.getOrElse(() => ALL.value),
  );

export const idOf = (value: unknown): Option.Option<number> =>
  pipe(Option.some(Number(value)), Option.filter(Number.isInteger));
