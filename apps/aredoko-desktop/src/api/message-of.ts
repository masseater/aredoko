import { Cause, Option, pipe } from "effect";

import type { ServerError } from "./server-error.ts";

export const messageOf = (cause: Cause.Cause<ServerError>): string =>
  pipe(
    Cause.findErrorOption(cause),
    Option.map(({ message }) => message),
    Option.getOrElse(() => Cause.pretty(cause)),
  );
