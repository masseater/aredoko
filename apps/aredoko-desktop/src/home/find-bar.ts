import { Html } from "effect/ui/html";

import { PackageScope } from "#/choose-scope/index.ts";
import { KindChips } from "#/filter-kind/index.ts";
import { PickFilesButton } from "#/manage-sources/index.ts";
import { SearchForm } from "#/search-assets/index.ts";
import { STATELESS, UNCHANGING } from "#/ui/index.ts";

/** @stability experimental */
export const FindBar = Html.component({ name: "FindBar", ...STATELESS }).make({
  ...UNCHANGING,
  view: (html) => {
    const search = html.div.class("search").children(SearchForm(html, {}));
    return html.div
      .class("stack-2")
      .children(
        html.div.class("row").children(search, PickFilesButton(html, {})),
        html.div.class("filters").children(PackageScope(html, {}), KindChips(html, {})),
      );
  },
});
