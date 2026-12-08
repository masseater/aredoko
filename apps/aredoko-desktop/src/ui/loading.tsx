import type { ReactNode } from "react";

import { Notice } from "./notice.tsx";

/** @hime5 aredoko-desktop.loading.loading */
const LOADING = "読み込んでいます…";

export const Loading = (): ReactNode => <Notice>{LOADING}</Notice>;
