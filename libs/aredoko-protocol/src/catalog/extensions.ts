/** @hime5 aredoko-protocol.extensions.loose-extensions */
export const LOOSE_EXTENSIONS = {
  texture: ["png", "jpg", "jpeg", "tga", "psd", "tif", "tiff", "bmp", "exr", "hdr", "gif"],
  model: ["fbx", "obj", "blend", "dae", "3ds", "glb", "gltf", "vrm"],
  audio: ["wav", "mp3", "ogg", "flac", "aif", "aiff"],
} as const;

/** @hime5 aredoko-protocol.extensions.archive-extensions */
export const ARCHIVE_EXTENSIONS = ["unitypackage", "zip"] as const;
