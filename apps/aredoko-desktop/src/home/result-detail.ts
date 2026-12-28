import type { packageSchema, searchResultSchema } from "aredoko-protocol";
import { fileNameOf } from "aredoko-protocol";
import { Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Package } from "lucide";

import { ResultPreview, originOf } from "#/asset/index.ts";
import type { LoadPreview } from "#/asset/index.ts";
import { ImportToUnityButton } from "#/import-to-unity/index.ts";
import type { ImportToUnity } from "#/import-to-unity/index.ts";
import { ActionButton, OpenerButton } from "#/ui/index.ts";
import type { OpenTarget, Target } from "#/ui/index.ts";

import { resultLinks } from "./result-links.ts";

/** @hime5 aredoko-desktop.result-detail.show-package */
const SHOW_PACKAGE = "パッケージを表示";

type Drawn<Msg> = View.Content<Msg, ImportToUnity | LoadPreview | OpenTarget>;

type Detail<Msg> = Readonly<{
  result: ReturnType<typeof searchResultSchema>["Type"];
  owner: Option.Option<ReturnType<typeof packageSchema>["Type"]>;
  onShowPackage: Msg;
}>;

const Opener = <Msg>(
  html: Html.H<Msg>,
  key: string,
  target: Option.Option<Target>,
): View.Children<Msg, OpenTarget> =>
  pipe(
    target,
    Option.map((known) => OpenerButton(html, { props: { target: known }, key })),
    Option.toArray,
  );

const Actions = <Msg>(
  html: Html.H<Msg>,
  { result, owner, onShowPackage }: Detail<Msg>,
): Drawn<Msg> => {
  const { file, folder, booth } = resultLinks(result, owner);
  return html.div
    .class("stack-2")
    .children(
      ImportToUnityButton(html, { props: { assetId: result.assetId } }),
      Opener(html, "file", file),
      Opener(html, "folder", folder),
      ActionButton(html, { icon: Package, label: SHOW_PACKAGE, onPress: onShowPackage }),
      Opener(html, "booth", booth),
    );
};

/** @stability experimental */
export const ResultDetail = <Msg>(html: Html.H<Msg>, detail: Detail<Msg>): Drawn<Msg> => {
  const { result } = detail;
  return html.aside
    .class("detail")
    .key(result.assetId.toString())
    .children(
      html.div.class("detail-preview").children(ResultPreview(html, result)),
      html.h3.class("detail-name").children(fileNameOf(result.pathname)),
      html.p.class("small", "quiet", "breaking").children(result.pathname),
      html.p.class("body").children(originOf(result)),
      Actions(html, detail),
    );
};
