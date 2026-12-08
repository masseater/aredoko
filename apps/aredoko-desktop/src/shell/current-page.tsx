import type { ComponentType, ReactNode } from "react";

import { HomePage } from "#/home/index.ts";
import { SettingsPage } from "#/settings/index.ts";

import { usePage } from "./navigation.ts";
import type { Page } from "./navigation.ts";

/** @hime5 aredoko-desktop.current-page.pages */
const PAGES: Readonly<Record<Page, ComponentType>> = {
  home: HomePage,
  settings: SettingsPage,
};

export const CurrentPage = (): ReactNode => {
  const Current = PAGES[usePage()];
  return <Current />;
};
