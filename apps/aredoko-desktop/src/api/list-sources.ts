import { sourceSchema } from "aredoko-protocol";
import { Schema } from "effect";
import { Query } from "effect/ui";

import { listSources } from "./aredoko.ts";
import { ServerError } from "./server-error.ts";

/** @stability experimental */
export class ListSources extends Query.Service<ListSources>()("aredoko/ListSources", {
  success: Schema.Array(sourceSchema()),
  error: ServerError,
  staleTime: 0,
  refetchInterval: "5 seconds",
}) {}

/**
 * @hime5 aredoko-desktop.list-sources.listing-sources
 * @stability experimental
 */
export const listingSources = ListSources.toLayer(() => listSources);
