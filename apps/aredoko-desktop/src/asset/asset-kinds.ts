import { assetKindSchema } from "aredoko-protocol";
import { Array, Record, pipe } from "effect";

/** @hime5 aredoko-desktop.asset-kinds.kind-labels */
export const KIND_LABELS: Readonly<Record<ReturnType<typeof assetKindSchema>["Type"], string>> = {
  texture: "テクスチャ",
  model: "3D モデル",
  material: "マテリアル",
  prefab: "プレハブ",
  shader: "シェーダー",
  animation: "アニメーション",
  audio: "オーディオ",
  scene: "シーン",
  script: "スクリプト",
  other: "その他",
};

/** @hime5 aredoko-desktop.asset-kinds.searchable-kinds */
export const SEARCHABLE_KINDS: readonly ReturnType<typeof assetKindSchema>["Type"][] = pipe(
  Record.values(assetKindSchema().enums),
  Array.filter((kind) => kind !== assetKindSchema().enums.other),
);
