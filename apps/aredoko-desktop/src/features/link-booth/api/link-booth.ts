import { useMutation } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import type { Package } from "aredoko-protocol";

import { linkBooth, useRefreshLibrary } from "#/shared/api/index.ts";

export const useLinkBooth = (): UseMutationResult<
  typeof Package.Type,
  Error,
  Readonly<{ packageId: number; url: string }>
> => {
  const refresh = useRefreshLibrary();
  return useMutation({ mutationFn: linkBooth, onSuccess: refresh });
};
