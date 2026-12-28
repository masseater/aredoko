import { Array as Arr, Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { ListPackages } from "#/api/index.ts";
import { Finding, FindingMessage, packageOf } from "#/asset/index.ts";

import { Assets } from "./assets.ts";
import { FirstImport } from "./first-import.ts";
import { ResultDetail } from "./result-detail.ts";
import { ScopeHeader } from "./scope-header.ts";

/** @hime5 aredoko-desktop.home-body.message */
const BodyMessage = UiSchema.TaggedEnum({ PressedShowPackage: { packageId: Schema.Int } });

/** @stability experimental */
export const HomeBody = Html.component({
  name: "HomeBody",
  model: Schema.Struct({}),
  message: BodyMessage,
  reads: { finding: Finding },
  queries: { packages: { query: ListPackages, args: () => ({}) } },
}).make({
  init: () => ({}),
  update: {
    PressedShowPackage: (step, { packageId }) =>
      step.send(Finding, FindingMessage.ShowedPackage({ packageId })),
  },
  view: (html) => {
    const packages = AsyncResult.value(html.queries.packages);
    const { packageId, selected } = html.reads.finding;
    if (
      AsyncResult.isSuccess(html.queries.packages) &&
      Option.exists(packages, Arr.isReadonlyArrayEmpty)
    ) {
      return html.div.class("body-frame").children(FirstImport(html, {}));
    }
    const header = pipe(
      packageId,
      Option.flatMap((id) => packageOf(packages, id)),
      Option.map((item) => ScopeHeader(html, item)),
      Option.toArray,
    );
    const detail = pipe(
      selected,
      Option.map((result) =>
        ResultDetail(html, {
          result,
          owner: packageOf(packages, result.packageId),
          onShowPackage: BodyMessage.PressedShowPackage({ packageId: result.packageId }),
        }),
      ),
      Option.toArray,
    );
    return html.div
      .class("body-frame", "body-columns")
      .children(html.div.class("assets").children(header, Assets(html, {})), detail);
  },
});
