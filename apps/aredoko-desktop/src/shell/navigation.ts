import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Atom } from "effect/reactivity";

/** @hime5 aredoko-desktop.navigation.page */
export type Page = "home" | "settings";

/** @hime5 aredoko-desktop.navigation.page-atom */
const pageAtom = Atom.make<Page>("home");

export const usePage = (): Page => useAtomValue(pageAtom);

export const useOpenPage = (): ((page: Page) => void) => useAtomSet(pageAtom);
