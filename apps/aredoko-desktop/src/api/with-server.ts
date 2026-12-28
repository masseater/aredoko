import { AredokoClient } from "aredoko-protocol";
import { Effect } from "effect";

export const withServer = <Args, Value, Failure>(
  answer: (args: Args) => Effect.Effect<Value, Failure, AredokoClient>,
): Effect.Effect<(args: Args) => Effect.Effect<Value, Failure>, never, AredokoClient> =>
  AredokoClient.pipe(
    Effect.map(
      (client) => (args) => answer(args).pipe(Effect.provideService(AredokoClient, client)),
    ),
  );
