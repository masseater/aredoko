import type { MutationStatus } from "@tanstack/react-query";
import { Option, Predicate, Schema, pipe } from "effect";

/** @hime5 aredoko-desktop.last-import.last-import */
export type LastImport =
  | { readonly status: "none" }
  | { readonly status: "pending" }
  | { readonly status: "placed"; readonly packages: number }
  | { readonly status: "failed"; readonly message: string };

/** @hime5 aredoko-desktop.last-import.no-import */
export const NO_IMPORT: LastImport = { status: "none" };

/** @hime5 aredoko-desktop.last-import.failed */
const FAILED = "取り込めませんでした";

const isPlaced = Schema.is(Schema.Int);

const messageOf = (error: unknown): string =>
  pipe(
    Option.liftPredicate(error, Predicate.isError),
    Option.map(({ message }) => message),
    Option.getOrElse(() => FAILED),
  );

export const lastImportOf = ({
  status,
  data,
  error,
}: Readonly<{ status: MutationStatus; data: unknown; error: unknown }>): LastImport => {
  if (status === "error") {
    return { status: "failed", message: messageOf(error) };
  }
  if (status === "success" && isPlaced(data)) {
    return { status: "placed", packages: data };
  }
  if (status === "pending") {
    return { status: "pending" };
  }
  return NO_IMPORT;
};
