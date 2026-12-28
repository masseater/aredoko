import { Duration, Effect, Schedule } from "effect";

/** @hime5 aredoko-desktop.persistent.retries */
const RETRIES = { times: 3, schedule: Schedule.exponential(Duration.fromInputUnsafe("1 second")) };

export const persistent = <Value, Failure, Needed>(
  request: Effect.Effect<Value, Failure, Needed>,
): Effect.Effect<Value, Failure, Needed> => request.pipe(Effect.retry(RETRIES));
