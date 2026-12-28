import { packageSchema } from "aredoko-protocol";
import { Schema } from "effect";
import { Query } from "effect/ui";

import { listPackages } from "./aredoko.ts";
import { ServerError } from "./server-error.ts";

/** @stability experimental */
export class ListPackages extends Query.Service<ListPackages>()("aredoko/ListPackages", {
  success: Schema.Array(packageSchema()),
  error: ServerError,
  staleTime: 0,
  refetchInterval: "5 seconds",
}) {}

/**
 * @hime5 aredoko-desktop.list-packages.listing-packages
 * @stability experimental
 */
export const listingPackages = ListPackages.toLayer(() => listPackages);
