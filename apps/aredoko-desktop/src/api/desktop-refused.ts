import { Predicate, Schema } from "effect";

const taggedError = Schema.TaggedError;

export class DesktopRefused extends taggedError<
  DesktopRefused,
  { readonly brand: unique symbol }
>()("DesktopRefused", { message: Schema.String }, { identifier: "DesktopRefused" }) {}

export const refusedBy = (cause: unknown): DesktopRefused => {
  if (Predicate.isError(cause)) {
    return DesktopRefused.make({ message: cause.message });
  }
  return DesktopRefused.make({ message: String(cause) });
};
