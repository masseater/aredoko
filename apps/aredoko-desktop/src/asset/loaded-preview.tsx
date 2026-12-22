import type { searchResultSchema } from "aredoko-protocol";
import { ImageOff } from "lucide-react";
import type { ReactNode } from "react";

import { usePreview } from "#/asset/queries.ts";

import { PreviewImage } from "./preview-image.tsx";

export const LoadedPreview = ({
  result,
}: Readonly<{ result: ReturnType<typeof searchResultSchema>["Type"] }>): ReactNode => {
  const preview = usePreview(result.assetId);
  if (!preview.isSuccess) {
    return <ImageOff className="text-muted-foreground size-8" />;
  }
  return <PreviewImage source={preview.data} alt={result.pathname} />;
};
