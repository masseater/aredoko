import { Layer } from "effect";

import { loadingAutostart } from "./load-autostart.ts";
import { settingAutostart } from "./set-autostart.ts";

/** @stability experimental */
export { SettingsPage } from "./settings-page.ts";

/**
 * @hime5 aredoko-desktop.settings.autostarting
 * @stability experimental
 */
export const autostarting = Layer.mergeAll(loadingAutostart, settingAutostart);
