import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Search } from "lucide-react";
import { useCallback } from "react";
import type { ChangeEvent, ReactNode, SubmitEvent } from "react";

import { useDraft, useSetDraft, useSubmitQuery } from "#/asset/index.ts";
import { Input } from "#/ui/index.ts";

import { ClearSearchButton } from "./clear-search-button.tsx";

/** @hime5 aredoko-desktop.search-form.placeholder */
const PLACEHOLDER = "木の床、赤いドラム缶、剣";

/** @hime5 aredoko-desktop.search-form.label */
const LABEL = "検索語";

/** @hime5 aredoko-desktop.search-form.submit */
const SUBMIT = "検索する";

export const SearchForm = (): ReactNode => {
  const draft = useDraft();
  const setDraft = useSetDraft();
  const submit = useSubmitQuery();
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
    },
    [setDraft],
  );
  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      submit(draft);
    },
    [submit, draft],
  );
  return (
    <form className="flex gap-2" onSubmit={onSubmit}>
      <Input
        type="text"
        enterKeyHint="search"
        placeholder={PLACEHOLDER}
        aria-label={LABEL}
        value={draft}
        onChange={onChange}
      />
      <ClearSearchButton />
      <Button type="submit">
        <Search />
        {SUBMIT}
      </Button>
    </form>
  );
};
