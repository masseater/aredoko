import { Button } from "@r_masseater/masseater-utils/ui/button";
import { useCallback } from "react";
import type { ChangeEvent, SubmitEvent, ReactNode } from "react";

import { useBoothDraft, useSetBoothDraft } from "#/link-booth/booth-draft.ts";
import { useLinkBooth } from "#/link-booth/link-booth.ts";
import { Input } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.booth-link-form.placeholder */
const PLACEHOLDER = "https://booth.pm/ja/items/…";

/** @hime5 aredoko-desktop.booth-link-form.label */
const LABEL = "BOOTH の商品ページの URL";

/** @hime5 aredoko-desktop.booth-link-form.submit */
const SUBMIT = "紐づける";

export const BoothLinkForm = ({ packageId }: Readonly<{ packageId: number }>): ReactNode => {
  const url = useBoothDraft(packageId);
  const setDraft = useSetBoothDraft();
  const link = useLinkBooth();
  const { mutate } = link;
  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraft({ packageId, url: event.target.value });
    },
    [packageId, setDraft],
  );
  const onSubmit = useCallback(
    (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      mutate({ packageId, url });
    },
    [mutate, packageId, url],
  );
  return (
    <form className="flex flex-col gap-2" onSubmit={onSubmit}>
      <div className="flex gap-2">
        <Input placeholder={PLACEHOLDER} aria-label={LABEL} value={url} onChange={onChange} />
        <Button type="submit" disabled={link.isPending}>
          {SUBMIT}
        </Button>
      </div>
      {link.isError && <p className="text-destructive text-xs">{link.error.message}</p>}
    </form>
  );
};
