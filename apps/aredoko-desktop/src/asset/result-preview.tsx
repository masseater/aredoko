import type { searchResultSchema } from "aredoko-protocol";
import { FileQuestion } from "lucide-react";
import type { ReactNode } from "react";

import { LoadedPreview } from "./loaded-preview.tsx";

export const ResultPreview = ({
  result,
}: Readonly<{ result: ReturnType<typeof searchResultSchema>["Type"] }>): ReactNode => {
  if (!result.hasPreview) {
    return <FileQuestion className="text-muted-foreground size-8" />;
  }
  return <LoadedPreview result={result} />;
};
