import { failed, requestFailed } from "aredoko-protocol";
import { Array, Effect, Option, pipe } from "effect";

type RequestFailed = Effect.Error<ReturnType<typeof requestFailed>>;

export const firstOr =
  (message: string) =>
  <Value, Failure, Requirements>(
    effect: Effect.Effect<readonly Value[], Failure, Requirements>,
  ): Effect.Effect<Value, RequestFailed, Requirements> =>
    failed(effect).pipe(
      Effect.flatMap((items) =>
        pipe(
          Array.head(items),
          Option.match({
            onNone: () => requestFailed("NotFound", message),
            onSome: (item) => Effect.succeed(item),
          }),
        ),
      ),
    );
