import { Array, Option, pipe, Number as Num } from "effect";
import { Box3, Matrix4, Vector3 } from "three";

import { beveled } from "./blend-bevel.ts";
import type { Bevel } from "./blend-bevel.ts";
import { mirrored, repeated } from "./blend-copies.ts";
import { meshFrom, shapeOf } from "./blend-geometry.ts";
import type { Shape } from "./blend-geometry.ts";
import type { MeshData } from "./blend-mesh.ts";
import { solidified } from "./blend-solidify.ts";
import { embedded, floatsOf, follow, instanceOf, intOf, listOf } from "./blend-structs.ts";
import type { Instance } from "./blend-structs.ts";
import { subdivided } from "./blend-subsurf.ts";
import { worldMatrix } from "./blend-transform.ts";

/** @hime5 aredoko-server.blend-modifiers.modifier */
type Modifier = (shape: Shape) => Shape;

/** @hime5 aredoko-server.blend-modifiers.none */
const NONE = 0;

/** @hime5 aredoko-server.blend-modifiers.bit */
const BIT = 2;

/** @hime5 aredoko-server.blend-modifiers.render */
const RENDER = 2;

/** @hime5 aredoko-server.blend-modifiers.subsurf */
const SUBSURF = 1;

/** @hime5 aredoko-server.blend-modifiers.mirror */
const MIRROR = 5;

/** @hime5 aredoko-server.blend-modifiers.array */
const ARRAY = 12;

/** @hime5 aredoko-server.blend-modifiers.multires */
const MULTIRES = 29;

/** @hime5 aredoko-server.blend-modifiers.solidify */
const SOLIDIFY = 33;

/** @hime5 aredoko-server.blend-modifiers.bevel */
const BEVEL = 24;

/** @hime5 aredoko-server.blend-modifiers.subsurf-crease */
const SUBSURF_CREASE = 16;

/** @hime5 aredoko-server.blend-modifiers.multires-crease */
const MULTIRES_CREASE = 4;

/** @hime5 aredoko-server.blend-modifiers.affect-edges */
const AFFECT_EDGES = 1;

/** @hime5 aredoko-server.blend-modifiers.limit-angle */
const LIMIT_ANGLE = 8;

/** @hime5 aredoko-server.blend-modifiers.limit-weight */
const LIMIT_WEIGHT = 16;

/** @hime5 aredoko-server.blend-modifiers.sextants */
const SEXTANTS = 6;

/** @hime5 aredoko-server.blend-modifiers.default-bevel-angle */
const DEFAULT_BEVEL_ANGLE = Math.PI / SEXTANTS;

/** @hime5 aredoko-server.blend-modifiers.simple */
const SIMPLE = 1;

/** @hime5 aredoko-server.blend-modifiers.preserve-corners */
const PRESERVE_CORNERS = 1;

/** @hime5 aredoko-server.blend-modifiers.max-levels */
const MAX_LEVELS = 2;

/** @hime5 aredoko-server.blend-modifiers.axis-x */
const AXIS_X = 8;

/** @hime5 aredoko-server.blend-modifiers.axis-bits */
const AXIS_BITS: readonly number[] = [AXIS_X, AXIS_X * BIT, AXIS_X * BIT * BIT];

/** @hime5 aredoko-server.blend-modifiers.flip-u */
const FLIP_U = 2;

/** @hime5 aredoko-server.blend-modifiers.flip-v */
const FLIP_V = 4;

/** @hime5 aredoko-server.blend-modifiers.constant */
const CONSTANT = 1;

/** @hime5 aredoko-server.blend-modifiers.relative */
const RELATIVE = 2;

/** @hime5 aredoko-server.blend-modifiers.object-offset */
const OBJECT_OFFSET = 4;

/** @hime5 aredoko-server.blend-modifiers.fit-length */
const FIT_LENGTH = 1;

/** @hime5 aredoko-server.blend-modifiers.rim */
const RIM = 1;

/** @hime5 aredoko-server.blend-modifiers.flip */
const FLIP = 32;

/** @hime5 aredoko-server.blend-modifiers.no-shell */
const NO_SHELL = 64;

/** @hime5 aredoko-server.blend-modifiers.default-thickness */
const DEFAULT_THICKNESS = 0.01;

/** @hime5 aredoko-server.blend-modifiers.default-factor */
const DEFAULT_FACTOR = -1;

/** @hime5 aredoko-server.blend-modifiers.epsilon */
const EPSILON = 1e-6;

/** @hime5 aredoko-server.blend-modifiers.zeros */
const ZEROS: readonly number[] = [NONE, NONE, NONE];

const hasBit = (value: number, bit: number): boolean => Math.floor(value / bit) % BIT !== NONE;

const int = (data: Instance, name: string): number =>
  Option.getOrElse(intOf({ instance: data, names: [name] }), () => NONE);

const floats = (data: Instance, name: string, fallback: readonly number[]): readonly number[] =>
  Option.getOrElse(floatsOf({ instance: data, names: [name] }), () => fallback);

const float = (data: Instance, name: string, fallback: number): number =>
  Option.getOrElse(Array.head(floats(data, name, [fallback])), () => fallback);

const frameOf = (object: Instance, data: Instance, name: string): Option.Option<Matrix4> =>
  pipe(
    follow({ instance: data, names: [name] }),
    Option.flatMap((block) => instanceOf({ file: data.file, block })),
    Option.map((other) => worldMatrix(object).invert().multiply(worldMatrix(other))),
  );

const mirrorOf = (object: Instance, data: Instance): Modifier => {
  const flag = int(data, "flag");
  const flagged = pipe(
    Array.makeBy(AXIS_BITS.length, (axis) => axis),
    Array.filter((axis) => hasBit(flag, AXIS_BITS[axis] ?? NONE)),
  );
  const axes = Array.match(flagged, {
    onEmpty: () => [int(data, "axis")],
    onNonEmpty: (all) => all,
  });
  const mirror = {
    axes,
    frame: Option.getOrElse(frameOf(object, data, "mirror_ob"), () => new Matrix4()).toArray(),
    flipU: hasBit(flag, FLIP_U),
    flipV: hasBit(flag, FLIP_V),
    uvOffset: floats(data, "uv_offset", ZEROS),
    uvShift: floats(data, "uv_offset_copy", ZEROS),
  };
  return mirrored(mirror);
};

const sizeOf = (shape: Shape): Vector3 => {
  const vectors = pipe(
    shape.points,
    Array.map((point) => new Vector3(...point)),
  );
  return new Box3().setFromPoints(vectors).getSize(new Vector3());
};

const offsetOf = (object: Instance, data: Instance, shape: Shape): Matrix4 => {
  const type = int(data, "offset_type");
  const translation = new Vector3();
  if (hasBit(type, CONSTANT)) {
    translation.add(new Vector3(...floats(data, "offset", ZEROS)));
  }
  if (hasBit(type, RELATIVE)) {
    translation.add(new Vector3(...floats(data, "scale", ZEROS)).multiply(sizeOf(shape)));
  }
  const relative = pipe(
    frameOf(object, data, "offset_ob"),
    Option.filter(() => hasBit(type, OBJECT_OFFSET)),
    Option.getOrElse(() => new Matrix4()),
  );
  return new Matrix4().makeTranslation(translation).multiply(relative);
};

const countOf = (data: Instance, step: number): number => {
  if (int(data, "fit_type") !== FIT_LENGTH) {
    return int(data, "count");
  }
  if (step <= EPSILON) {
    return SIMPLE;
  }
  return Math.floor((float(data, "length", NONE) + EPSILON) / step) + SIMPLE;
};

const arrayOf =
  (object: Instance, data: Instance): Modifier =>
  (shape) => {
    const offset = offsetOf(object, data, shape);
    const step = new Vector3().setFromMatrixPosition(offset).length();
    const uvOffset = floats(data, "uv_offset", ZEROS);
    return repeated({ count: countOf(data, step), offset: offset.toArray(), uvOffset })(shape);
  };

const solidifyOf = (data: Instance): Modifier => {
  const flag = int(data, "flag");
  const solidify = {
    thickness: float(data, "offset", DEFAULT_THICKNESS),
    factor: float(data, "offset_fac", DEFAULT_FACTOR),
    rim: hasBit(flag, RIM),
    shell: !hasBit(flag, NO_SHELL),
    flip: hasBit(flag, FLIP),
    shellMaterial: int(data, "mat_ofs"),
    rimMaterial: int(data, "mat_ofs_rim"),
  };
  return solidified(solidify);
};

const subdivisionOf = (
  data: Instance,
  names: Readonly<{ levels: string; crease: number; simple: (value: number) => boolean }>,
): Modifier => {
  const levels = Num.clamp(int(data, names.levels), { minimum: NONE, maximum: MAX_LEVELS });
  const rules = {
    smooth: !names.simple(int(data, "subdivType") + int(data, "simple")),
    corners: int(data, "boundary_smooth") === PRESERVE_CORNERS,
    creases: hasBit(int(data, "flags"), names.crease),
  };
  return subdivided({ levels, rules });
};

const limitOf = (data: Instance): Bevel["limit"] => {
  const flags = int(data, "lim_flags");
  if (int(data, "affect_type") !== AFFECT_EDGES) {
    return "none";
  }
  if (hasBit(flags, LIMIT_ANGLE)) {
    return "angle";
  }
  if (hasBit(flags, LIMIT_WEIGHT)) {
    return "weight";
  }
  return "all";
};

const bevelOf = (data: Instance): Modifier =>
  beveled({ limit: limitOf(data), angle: float(data, "bevel_angle", DEFAULT_BEVEL_ANGLE) });

/** @hime5 aredoko-server.blend-modifiers.builders */
const builders: Readonly<Record<number, (object: Instance, data: Instance) => Modifier>> = {
  [SUBSURF]: (_object, data) =>
    subdivisionOf(data, {
      levels: "renderLevels",
      crease: SUBSURF_CREASE,
      simple: (value) => value === SIMPLE,
    }),
  [MULTIRES]: (_object, data) =>
    subdivisionOf(data, {
      levels: "renderlvl",
      crease: MULTIRES_CREASE,
      simple: (value) => value !== NONE,
    }),
  [MIRROR]: mirrorOf,
  [ARRAY]: arrayOf,
  [SOLIDIFY]: (_object, data) => solidifyOf(data),
  [BEVEL]: (_object, data) => bevelOf(data),
};

const modifierOf =
  (object: Instance) =>
  (data: Instance): Option.Option<Modifier> =>
    Option.gen(function* modifier() {
      const base = yield* embedded({
        lookup: { instance: data, names: ["modifier"] },
        structName: "ModifierData",
      });
      const enabled = hasBit(int(base, "mode"), RENDER);
      const build = yield* Option.fromNullishOr(builders[int(base, "type")]);
      return yield* Option.liftPredicate(build(object, data), () => enabled);
    });

export const modifiedMesh = ({
  object,
  mesh,
}: Readonly<{ object: Instance; mesh: MeshData }>): MeshData =>
  pipe(
    listOf({ instance: object, names: ["modifiers"] }),
    Array.map(modifierOf(object)),
    Array.getSomes,
    Array.match({
      onEmpty: () => mesh,
      onNonEmpty: (modifiers) => {
        let shape = shapeOf(mesh);
        for (const modifier of modifiers) {
          shape = modifier(shape);
        }
        return meshFrom({ shape, base: mesh });
      },
    }),
  );
