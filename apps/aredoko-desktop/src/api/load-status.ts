import { statusSchema } from "aredoko-protocol";
import { Query } from "effect/ui";

import { getStatus } from "./aredoko.ts";
import { ServerError } from "./server-error.ts";

/** @stability experimental */
export class LoadStatus extends Query.Service<LoadStatus>()("aredoko/LoadStatus", {
  success: statusSchema(),
  error: ServerError,
  staleTime: 0,
  refetchInterval: "2 seconds",
}) {}

/**
 * @hime5 aredoko-desktop.load-status.loading-status
 * @stability experimental
 */
export const loadingStatus = LoadStatus.toLayer(() => getStatus);
