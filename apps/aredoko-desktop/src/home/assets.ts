import { String as Str } from "effect";
import { Html } from "effect/ui/html";

import { Finding } from "#/asset/index.ts";
import { STATELESS, UNCHANGING } from "#/ui/index.ts";

import { AssetBrowser } from "./asset-browser.ts";
import { SearchResults } from "./search-results.ts";

/** @stability experimental */
export const Assets = Html.component({
  name: "Assets",
  ...STATELESS,
  reads: { finding: Finding },
}).make({
  ...UNCHANGING,
  view: (html) => {
    if (Str.isEmpty(html.reads.finding.query)) {
      return AssetBrowser(html, {});
    }
    return SearchResults(html, {});
  },
});
