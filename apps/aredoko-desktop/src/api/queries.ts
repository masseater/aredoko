import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import type { statusSchema } from "aredoko-protocol";

import { getStatus } from "./aredoko.ts";

/** @hime5 aredoko-desktop.queries.status-interval */
const STATUS_INTERVAL = 2000;

/** @hime5 aredoko-desktop.queries.library-poll */
export const LIBRARY_POLL = { refetchInterval: 5000, retry: false } as const;

/** @hime5 aredoko-desktop.queries.status-key */
const STATUS_KEY = ["status"];

/** @hime5 aredoko-desktop.queries.sources-key */
export const SOURCES_KEY = ["sources"];

/** @hime5 aredoko-desktop.queries.packages-key */
export const PACKAGES_KEY = ["packages"];

/** @hime5 aredoko-desktop.queries.assets-key */
export const ASSETS_KEY = ["assets"];

export const useStatus = (): UseQueryResult<ReturnType<typeof statusSchema>["Type"]> =>
  useQuery(
    queryOptions({
      queryKey: STATUS_KEY,
      queryFn: getStatus,
      refetchInterval: STATUS_INTERVAL,
      retry: false,
    }),
  );

export const useRefreshLibrary = (): (() => Promise<unknown>) => {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: SOURCES_KEY }),
      client.invalidateQueries({ queryKey: PACKAGES_KEY }),
      client.invalidateQueries({ queryKey: ASSETS_KEY }),
      client.invalidateQueries({ queryKey: STATUS_KEY }),
    ]);
};
