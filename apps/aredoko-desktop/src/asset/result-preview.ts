import type { searchResultSchema } from "aredoko-protocol";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { FileQuestion } from "lucide";

import { Icon } from "#/ui/index.ts";

import type { LoadPreview } from "./load-preview.ts";
import { LoadedPreview } from "./loaded-preview.ts";

/** @stability experimental */
export const ResultPreview = <Msg>(
  html: Html.H<Msg>,
  { assetId, pathname, hasPreview }: ReturnType<typeof searchResultSchema>["Type"],
): View.Content<Msg, LoadPreview> => {
  if (!hasPreview) {
    return Icon(html, FileQuestion, "icon-preview");
  }
  return LoadedPreview(html, { props: { assetId, alt: pathname }, key: assetId.toString() });
};
