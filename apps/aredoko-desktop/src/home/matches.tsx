import { Array } from "effect";
import type { ReactNode } from "react";

import { NothingFound } from "./nothing-found.tsx";
import { ResultGrid } from "./result-grid.tsx";
import type { Results } from "./search-view.ts";

/** @hime5 aredoko-desktop.matches.empty */
const EMPTY = "見つかりませんでした";

export const Matches = ({ matches }: Readonly<{ matches: Results }>): ReactNode => {
  if (Array.isReadonlyArrayEmpty(matches)) {
    return <NothingFound text={EMPTY} />;
  }
  return <ResultGrid results={matches} />;
};
