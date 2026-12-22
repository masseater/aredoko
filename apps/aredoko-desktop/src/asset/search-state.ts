import { useAtomSet, useAtomValue } from "@effect/atom-react";
import type { assetKindSchema, searchResultSchema } from "aredoko-protocol";
import { Array, Option, pipe } from "effect";
import { Atom } from "effect/reactivity";

export type Kind = ReturnType<typeof assetKindSchema>["Type"];

export type Result = ReturnType<typeof searchResultSchema>["Type"];

/** @hime5 aredoko-desktop.search-state.draft-atom */
const draftAtom = Atom.make("");

/** @hime5 aredoko-desktop.search-state.query-atom */
const queryAtom = Atom.make("");

/** @hime5 aredoko-desktop.search-state.kinds-atom */
const kindsAtom = Atom.make<readonly Kind[]>([]);

/** @hime5 aredoko-desktop.search-state.selected-result-atom */
const selectedResultAtom = Atom.make<Option.Option<Result>>(Option.none());

/** @hime5 aredoko-desktop.search-state.others-shown-atom */
const othersShownAtom = Atom.make(false);

export const useDraft = (): string => useAtomValue(draftAtom);

export const useSetDraft = (): ((draft: string) => void) => useAtomSet(draftAtom);

export const useQueryText = (): string => useAtomValue(queryAtom);

export const useSubmitQuery = (): ((query: string) => void) => {
  const setQuery = useAtomSet(queryAtom);
  const setSelected = useAtomSet(selectedResultAtom);
  const setOthersShown = useAtomSet(othersShownAtom);
  return (query) => {
    setSelected(Option.none());
    setOthersShown(false);
    setQuery(query);
  };
};

export const useClearSearch = (): (() => void) => {
  const setDraft = useAtomSet(draftAtom);
  const submit = useSubmitQuery();
  return () => {
    setDraft("");
    submit("");
  };
};

export const useSelectedResult = (): Option.Option<Result> => useAtomValue(selectedResultAtom);

export const useSelectResult = (): ((result: Option.Option<Result>) => void) =>
  useAtomSet(selectedResultAtom);

export const useOthersShown = (): boolean => useAtomValue(othersShownAtom);

export const useShowOthers = (): (() => void) => {
  const setOthersShown = useAtomSet(othersShownAtom);
  return () => {
    setOthersShown(true);
  };
};

export const useKinds = (): readonly Kind[] => useAtomValue(kindsAtom);

export const useToggleKind = (): ((kind: Kind) => void) => {
  const kinds = useAtomValue(kindsAtom);
  const setKinds = useAtomSet(kindsAtom);
  return (kind) => {
    if (Array.contains(kinds, kind)) {
      setKinds(
        pipe(
          kinds,
          Array.filter((current) => current !== kind),
        ),
      );
      return;
    }
    setKinds(Array.append(kinds, kind));
  };
};
