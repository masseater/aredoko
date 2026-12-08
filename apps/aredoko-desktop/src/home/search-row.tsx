import type { ReactNode } from "react";

import { PickFilesButton } from "#/manage-sources/index.ts";
import { SearchForm } from "#/search-assets/index.ts";

export const SearchRow = (): ReactNode => (
  <div className="flex gap-2">
    <div className="min-w-0 flex-1">
      <SearchForm />
    </div>
    <PickFilesButton variant="outline" />
  </div>
);
