import { Option, pipe } from "effect";
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { EulerOrder } from "three";

import { floatsOf, follow, instanceOf, intOf } from "./blend-structs.ts";
import type { Instance } from "./blend-structs.ts";

/** @hime5 aredoko-server.blend-transform.quaternion-mode */
const QUATERNION_MODE = 0;

/** @hime5 aredoko-server.blend-transform.axis-angle-mode */
const AXIS_ANGLE_MODE = -1;

/** @hime5 aredoko-server.blend-transform.xyz-euler-mode */
const XYZ_EULER_MODE = 1;

/** @hime5 aredoko-server.blend-transform.none */
const NONE = 0;

/** @hime5 aredoko-server.blend-transform.next */
const NEXT = 1;

/** @hime5 aredoko-server.blend-transform.max-depth */
const MAX_DEPTH = 64;

/** @hime5 aredoko-server.blend-transform.unit */
const UNIT = 1;

/** @hime5 aredoko-server.blend-transform.identity */
const IDENTITY: readonly number[] = [UNIT, UNIT, UNIT];

/** @hime5 aredoko-server.blend-transform.origin */
const ORIGIN: readonly number[] = [NONE, NONE, NONE];

/** @hime5 aredoko-server.blend-transform.up */
const UP: readonly number[] = [NONE, UNIT, NONE];

/** @hime5 aredoko-server.blend-transform.euler-modes */
const EULER_MODE = {
  xyz: 1,
  xzy: 2,
  yxz: 3,
  yzx: 4,
  zxy: 5,
  zyx: 6,
} as const;

const eulerOrderOf = (mode: number): EulerOrder => {
  switch (mode) {
    case EULER_MODE.xzy: {
      return "YZX";
    }
    case EULER_MODE.yxz: {
      return "ZXY";
    }
    case EULER_MODE.yzx: {
      return "XZY";
    }
    case EULER_MODE.zxy: {
      return "YXZ";
    }
    case EULER_MODE.zyx: {
      return "XYZ";
    }
    default: {
      return "ZYX";
    }
  }
};

const vector = ([first = NONE, second = NONE, third = NONE]: readonly number[]): Vector3 =>
  new Vector3(first, second, third);

const floats = (
  object: Instance,
  names: readonly string[],
  fallback: readonly number[],
): readonly number[] => Option.getOrElse(floatsOf({ instance: object, names }), () => fallback);

const quaternionOf = (object: Instance): Quaternion => {
  const [real = UNIT, first = NONE, second = NONE, third = NONE] = floats(object, ["quat"], []);
  return new Quaternion(first, second, third, real).normalize();
};

const axisAngleOf = (object: Instance): Quaternion => {
  const axis = vector(floats(object, ["rotAxis"], UP)).normalize();
  const [angle = NONE] = floats(object, ["rotAngle"], []);
  return new Quaternion().setFromAxisAngle(axis, angle);
};

const rotationOf = (object: Instance): Quaternion => {
  const mode = Option.getOrElse(
    intOf({ instance: object, names: ["rotmode"] }),
    () => XYZ_EULER_MODE,
  );
  if (mode === QUATERNION_MODE) {
    return quaternionOf(object);
  }
  if (mode === AXIS_ANGLE_MODE) {
    return axisAngleOf(object);
  }
  const [first = NONE, second = NONE, third = NONE] = floats(object, ["rot"], ORIGIN);
  const order = eulerOrderOf(mode);
  return new Quaternion().setFromEuler(new Euler(first, second, third, order));
};

const localOf = (object: Instance): Matrix4 => {
  const position = vector(floats(object, ["loc"], ORIGIN)).add(
    vector(floats(object, ["dloc"], ORIGIN)),
  );
  const scale = vector(floats(object, ["size", "scale"], IDENTITY)).multiply(
    vector(floats(object, ["dscale"], IDENTITY)),
  );
  return new Matrix4().compose(position, rotationOf(object), scale);
};

const worldOf = (object: Instance, depth: number): Matrix4 => {
  const local = localOf(object);
  if (depth >= MAX_DEPTH) {
    return local;
  }
  return pipe(
    follow({ instance: object, names: ["parent"] }),
    Option.flatMap((block) => instanceOf({ file: object.file, block })),
    Option.map((parent) => {
      const identity = new Matrix4().toArray();
      const inverse = new Matrix4().fromArray(floats(object, ["parentinv"], identity));
      return worldOf(parent, depth + NEXT)
        .multiply(inverse)
        .multiply(local);
    }),
    Option.getOrElse(() => local),
  );
};

export const worldMatrix = (object: Instance): Matrix4 => worldOf(object, NONE);
