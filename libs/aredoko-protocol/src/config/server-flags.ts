/** @hime5 aredoko-protocol.server-flags.server-flags */
const SERVER_FLAGS = {
  dataDirectory: "data-dir",
  modelDirectory: "model-dir",
  parentPid: "parent-pid",
} as const;

export const serverFlags = (): typeof SERVER_FLAGS => SERVER_FLAGS;
