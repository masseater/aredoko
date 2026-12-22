import { useMutation } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import type { packageSchema } from "aredoko-protocol";

import { linkBooth, useRefreshLibrary } from "#/api/index.ts";

export const useLinkBooth = (): UseMutationResult<
  ReturnType<typeof packageSchema>["Type"],
  Error,
  Readonly<{ packageId: number; url: string }>
> => {
  const refresh = useRefreshLibrary();
  return useMutation({ mutationFn: linkBooth, onSuccess: refresh });
};
