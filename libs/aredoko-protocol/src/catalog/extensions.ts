/** @hime5 aredoko-protocol.extensions.texture-extensions */
const TEXTURE_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "tga",
  "psd",
  "tif",
  "tiff",
  "bmp",
  "exr",
  "hdr",
  "gif",
] as const;

/** @hime5 aredoko-protocol.extensions.model-extensions */
const MODEL_EXTENSIONS = ["fbx", "obj", "blend", "dae", "3ds", "glb", "gltf", "vrm"] as const;

/** @hime5 aredoko-protocol.extensions.audio-extensions */
const AUDIO_EXTENSIONS = ["wav", "mp3", "ogg", "flac", "aif", "aiff"] as const;

/** @hime5 aredoko-protocol.extensions.loose-extensions */
const LOOSE_EXTENSIONS = {
  texture: TEXTURE_EXTENSIONS,
  model: MODEL_EXTENSIONS,
  audio: AUDIO_EXTENSIONS,
} as const;

export const looseExtensions = (): typeof LOOSE_EXTENSIONS => LOOSE_EXTENSIONS;

/** @hime5 aredoko-protocol.extensions.archive-extensions */
const ARCHIVE_EXTENSIONS = ["unitypackage", "zip"] as const;

export const sourceExtensions = (): string[] => [
  ...ARCHIVE_EXTENSIONS,
  ...TEXTURE_EXTENSIONS,
  ...MODEL_EXTENSIONS,
  ...AUDIO_EXTENSIONS,
];
