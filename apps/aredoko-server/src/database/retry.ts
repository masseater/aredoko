import { Duration } from "effect";

/** @hime5 aredoko-server.retry.retry */
export const RETRY = {
  firstMillis: 1000,
  longestMillis: Duration.toMillis(Duration.fromInputUnsafe("10 minutes")),
  doublings: 10,
} as const;
