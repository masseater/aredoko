import type { searchResultSchema } from "aredoko-protocol";
import { Option } from "effect";
import type { ReactNode } from "react";

import { ImportToUnityButton } from "#/import-to-unity/index.ts";
import { OpenerButton } from "#/ui/index.ts";

import { ShowPackageButton } from "./show-package-button.tsx";
import { useResultLinks } from "./use-result-links.ts";

export const ResultActions = ({
  result,
}: Readonly<{ result: ReturnType<typeof searchResultSchema>["Type"] }>): ReactNode => {
  const { file, revealed, booth } = useResultLinks(result);
  return (
    <div className="flex flex-col gap-2">
      <ImportToUnityButton assetId={result.assetId} />
      {Option.isSome(file) && <OpenerButton opens="file" target={file.value} />}
      {Option.isSome(revealed) && <OpenerButton opens="reveal" target={revealed.value} />}
      <ShowPackageButton id={result.packageId} />
      {Option.isSome(booth) && <OpenerButton opens="booth" target={booth.value} />}
    </div>
  );
};
