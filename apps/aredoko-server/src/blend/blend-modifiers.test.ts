import { describe, expect, it } from "@effect/vitest";
import { Array, pipe } from "effect";
import { Matrix4 } from "three";

import { beveled } from "./blend-bevel.ts";
import { mirrored, repeated } from "./blend-copies.ts";
import type { Point, Shape } from "./blend-geometry.ts";
import { solidified } from "./blend-solidify.ts";
import { subdivided } from "./blend-subsurf.ts";

/** @hime5 aredoko-server.blend-modifiers-test.none */
const NONE = 0;

/** @hime5 aredoko-server.blend-modifiers-test.unit */
const UNIT = 1;

/** @hime5 aredoko-server.blend-modifiers-test.away */
const AWAY = -1;

/** @hime5 aredoko-server.blend-modifiers-test.half */
const HALF = 0.5;

/** @hime5 aredoko-server.blend-modifiers-test.step */
const STEP = 2;

/** @hime5 aredoko-server.blend-modifiers-test.square */
const SQUARE = 4;

/** @hime5 aredoko-server.blend-modifiers-test.box-points */
const BOX_POINTS = 8;

/** @hime5 aredoko-server.blend-modifiers-test.box-faces */
const BOX_FACES = 6;

/** @hime5 aredoko-server.blend-modifiers-test.copies */
const COPIES = 3;

/** @hime5 aredoko-server.blend-modifiers-test.thickness */
const THICKNESS = 0.1;

/** @hime5 aredoko-server.blend-modifiers-test.pull-parts */
const PULL_PARTS = 5;

/** @hime5 aredoko-server.blend-modifiers-test.pull-whole */
const PULL_WHOLE = 9;

/** @hime5 aredoko-server.blend-modifiers-test.digits */
const DIGITS = 6;

/** @hime5 aredoko-server.blend-modifiers-test.smooth */
const SMOOTH = { smooth: true, corners: true, creases: true };

/** @hime5 aredoko-server.blend-modifiers-test.shape-keys */
const SHAPE_KEYS = { rim: true, shell: true, flip: false, shellMaterial: UNIT, rimMaterial: STEP };

/** @hime5 aredoko-server.blend-modifiers-test.square-points */
const squarePoints: readonly Point[] = [
  [NONE, NONE, NONE],
  [UNIT, NONE, NONE],
  [UNIT, UNIT, NONE],
  [NONE, UNIT, NONE],
];

/** @hime5 aredoko-server.blend-modifiers-test.plane */
const plane: Shape = {
  points: squarePoints,
  faces: [
    {
      vertices: Array.makeBy(SQUARE, (vertex) => vertex),
      uvs: pipe(
        squarePoints,
        Array.flatMap(([across, up]) => [across, up]),
      ),
      material: NONE,
    },
  ],
  edges: [],
};

/** @hime5 aredoko-server.blend-modifiers-test.box */
const box = solidified({ thickness: UNIT, factor: NONE, ...SHAPE_KEYS })(plane);

it("solidifies a plane into a closed box", () => {
  expect(box.points).toHaveLength(BOX_POINTS);
  expect(box.faces).toHaveLength(BOX_FACES);
  expect(box.points[NONE]).toStrictEqual([NONE, NONE, -HALF]);
});

it("subdivides a box with Catmull-Clark", () => {
  const pull = PULL_PARTS / PULL_WHOLE;
  const result = subdivided({ levels: UNIT, rules: SMOOTH })(box);

  expect(result.faces).toHaveLength(BOX_FACES * SQUARE);

  const [across = NONE, up = NONE, depth = NONE] = result.points[NONE] ?? [];
  const pulled = HALF - HALF * pull;

  expect(across).toBeCloseTo(pulled, DIGITS);
  expect(up).toBeCloseTo(pulled, DIGITS);
  expect(depth).toBeCloseTo(-HALF * pull, DIGITS);
});

describe("modifiers", () => {
  it("keeps beveled edges sharp through subdivision", () => {
    const sharp = beveled({ limit: "angle", angle: THICKNESS })(box);
    const result = subdivided({ levels: STEP, rules: SMOOTH })(sharp);

    expect(sharp.edges).toHaveLength(BOX_FACES * STEP);
    expect(result.points.slice(NONE, BOX_POINTS)).toStrictEqual(box.points);
  });

  it("keeps a plane's corners with corner-preserving boundaries", () => {
    const result = subdivided({ levels: STEP, rules: SMOOTH })(plane);

    expect(result.faces).toHaveLength(SQUARE * SQUARE);
    expect(result.points.slice(NONE, SQUARE)).toStrictEqual(squarePoints);
  });

  it("mirrors across an axis", () => {
    const frame = new Matrix4().toArray();
    const base = { axes: [NONE], frame, flipU: false, flipV: false, uvOffset: [], uvShift: [] };
    const result = mirrored(base)(plane);

    expect(result.points).toHaveLength(SQUARE * STEP);
    expect(result.points[SQUARE + UNIT]).toStrictEqual([AWAY, NONE, NONE]);
    expect(result.faces).toHaveLength(STEP);
  });

  it("repeats by an offset", () => {
    const offset = new Matrix4().makeTranslation(STEP, NONE, NONE).toArray();
    const result = repeated({ count: COPIES, offset, uvOffset: [] })(plane);

    expect(result.faces).toHaveLength(COPIES);
    expect(result.points.at(AWAY)).toStrictEqual([STEP * STEP, UNIT, NONE]);
  });

  it("solidifies behind the normal with shell and rim materials", () => {
    const result = solidified({ thickness: THICKNESS, factor: AWAY, ...SHAPE_KEYS })(plane);
    const depths = pipe(
      result.points,
      Array.map((point) => point[STEP]),
    );
    const materials = pipe(
      result.faces,
      Array.map(({ material }) => material),
    );

    expect(new Set(depths)).toStrictEqual(new Set([-THICKNESS, NONE]));
    expect(materials).toStrictEqual([NONE, UNIT, ...Array.replicate(STEP, SQUARE)]);
  });
});
