import { GraphNode, Quat, Vec3 } from 'playcanvas';
import {
  facing,
  jump,
  path,
  type PathMotion,
  type PathOptions,
  punch,
  shake,
  type VectorAccess,
} from '../motion';
import { type Access, Motion, type Tweener } from '../tweener';
import { RotateMode, type ShakeRandomness } from '../types';
import { valueType } from '../values';
import { animate, bind, install } from './shared';

/** Something to look at: a position in the world, or an entity. */
export type LookTarget = Vec3 | GraphNode;
/** An axis whose difference in position is ignored, so `'y'` keeps an object upright. */
export type LookAxis = 'x' | 'y' | 'z';

/** Tweens of the position, rotation and scale of an entity. */
export interface TransformTweens {
  /**
   * Moves to a position in the world.
   * @param end The position.
   * @param duration Seconds.
   * @example
   * this.entity.doMove(new Vec3(0, 5, 0), 1).setEase(Ease.OutBounce);
   */
  doMove(end: Vec3, duration: number): Tweener<Vec3>;
  /** Moves to an X position in the world, and leaves Y and Z to others. */
  doMoveX(end: number, duration: number): Tweener<number>;
  /** Moves to a Y position in the world, and leaves X and Z to others. */
  doMoveY(end: number, duration: number): Tweener<number>;
  /** Moves to a Z position in the world, and leaves X and Y to others. */
  doMoveZ(end: number, duration: number): Tweener<number>;
  /** Moves to a position relative to the parent. */
  doLocalMove(end: Vec3, duration: number): Tweener<Vec3>;
  /** Moves to an X position relative to the parent, and leaves Y and Z to others. */
  doLocalMoveX(end: number, duration: number): Tweener<number>;
  /** Moves to a Y position relative to the parent, and leaves X and Z to others. */
  doLocalMoveY(end: number, duration: number): Tweener<number>;
  /** Moves to a Z position relative to the parent, and leaves X and Y to others. */
  doLocalMoveZ(end: number, duration: number): Tweener<number>;

  /**
   * Turns to a rotation in the world.
   * @param end Angles in degrees, or how much to turn for the `…AxisAdd` modes.
   * @param duration Seconds.
   * @param mode How to get there. Usually `RotateMode.Fast`, the shortest way.
   * @example
   * // Spin forever
   * this.entity
   *   .doRotate(new Vec3(0, 360, 0), 2, RotateMode.LocalAxisAdd)
   *   .setEase(Ease.Linear)
   *   .setLoops(-1);
   */
  doRotate(end: Vec3, duration: number, mode?: RotateMode): Tweener<Vec3>;
  /** Turns to a rotation relative to the parent. See {@link doRotate}. */
  doLocalRotate(end: Vec3, duration: number, mode?: RotateMode): Tweener<Vec3>;
  /** Turns to a rotation in the world, the shortest way. */
  doRotateQuaternion(end: Quat, duration: number): Tweener<Quat>;
  /** Turns to a rotation relative to the parent, the shortest way. */
  doLocalRotateQuaternion(end: Quat, duration: number): Tweener<Quat>;
  /**
   * Turns the front (-Z) to a target, at the position it has when the tween starts.
   * @param target A position in the world, or an entity.
   * @param duration Seconds.
   * @param ignore An axis to ignore, such as `'y'` to stay upright.
   * @param up What is up. Usually `Vec3.UP`.
   */
  doLookAt(target: LookTarget, duration: number, ignore?: LookAxis, up?: Vec3): Tweener<Vec3>;
  /** Turns the front (-Z) to a target that moves meanwhile. See {@link doLookAt}. */
  doDynamicLookAt(target: LookTarget, duration: number, ignore?: LookAxis, up?: Vec3): Motion;

  /**
   * Scales to a size relative to the parent.
   * @param end One number for all axes, or a `Vec3`.
   * @param duration Seconds.
   * @example
   * this.entity.doScale(1, 0.3).from(0).setEase(Ease.OutBack);
   */
  doScale(end: number | Vec3, duration: number): Tweener<number | Vec3>;
  /** Scales along X, and leaves Y and Z to others. */
  doScaleX(end: number, duration: number): Tweener<number>;
  /** Scales along Y, and leaves X and Z to others. */
  doScaleY(end: number, duration: number): Tweener<number>;
  /** Scales along Z, and leaves X and Y to others. */
  doScaleZ(end: number, duration: number): Tweener<number>;

  /**
   * Jumps to a position in the world.
   * @param end Where to land.
   * @param power How high each jump is, in units.
   * @param jumps How many jumps.
   * @param duration Seconds of all jumps together.
   */
  doJump(end: Vec3, power: number, jumps: number, duration: number): Motion;
  /** Jumps to a position relative to the parent. See {@link doJump}. */
  doLocalJump(end: Vec3, power: number, jumps: number, duration: number): Motion;

  /**
   * Moves along points in the world, from where it is, at an even speed.
   * @param points Where to go through. The start is not one of them.
   * @param duration Seconds.
   * @param options The shape of the way, and whether to close it and to look ahead.
   * @example
   * this.entity.doPath([new Vec3(2, 0, 0), new Vec3(2, 0, 2)], 3, { closed: true, lookAt: true });
   */
  doPath(points: readonly Vec3[], duration: number, options?: PathOptions): PathMotion;
  /** Moves along points relative to the parent. See {@link doPath}. */
  doLocalPath(points: readonly Vec3[], duration: number, options?: PathOptions): PathMotion;

  /**
   * Swings the position in a direction and back, like a spring.
   * @param amount The direction, and how far the first swing goes.
   * @param duration Seconds.
   * @param vibrato How many swings per second. Usually 10.
   * @param elasticity How far it swings to the other side, from 0 to 1. Usually 1.
   */
  doPunchPosition(amount: Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
  /** Swings the rotation, by angles in degrees around its own axes. See {@link doPunchPosition}. */
  doPunchRotation(amount: Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
  /**
   * Swings the scale, for example when something is clicked. See {@link doPunchPosition}.
   * @param amount How much is added to the scale. One number is for all axes.
   */
  doPunchScale(
    amount: number | Vec3,
    duration: number,
    vibrato?: number,
    elasticity?: number,
  ): Motion;
  /**
   * Shakes the position, and ends where it began.
   * @param duration Seconds.
   * @param strength How far, in units. A `Vec3` sets each axis. Usually 1.
   * @param vibrato How many shakes per second. Usually 10.
   * @param randomness How much the direction varies, in degrees from 0 to 180. Usually 90.
   * @param fadeOut Whether it gets weaker towards the end. Usually true.
   * @param mode `ShakeRandomness.Harmonic` is softer.
   */
  doShakePosition(
    duration: number,
    strength?: number | Vec3,
    vibrato?: number,
    randomness?: number,
    fadeOut?: boolean,
    mode?: ShakeRandomness,
  ): Motion;
  /** Shakes the rotation. The strength is in degrees, usually 90. See {@link doShakePosition}. */
  doShakeRotation(
    duration: number,
    strength?: number | Vec3,
    vibrato?: number,
    randomness?: number,
    fadeOut?: boolean,
    mode?: ShakeRandomness,
  ): Motion;
  /** Shakes the scale. See {@link doShakePosition}. */
  doShakeScale(
    duration: number,
    strength?: number | Vec3,
    vibrato?: number,
    randomness?: number,
    fadeOut?: boolean,
    mode?: ShakeRandomness,
  ): Motion;

  /**
   * Moves by an amount in the world. Unlike other tweens, several of these on one entity add up.
   * @param by How far to move.
   * @param duration Seconds.
   */
  doBlendableMoveBy(by: Vec3, duration: number): Tweener<Vec3>;
  /** Moves by an amount relative to the parent. See {@link doBlendableMoveBy}. */
  doBlendableLocalMoveBy(by: Vec3, duration: number): Tweener<Vec3>;
  /** Turns by angles around the axes of the world. Several of these add up. */
  doBlendableRotateBy(by: Vec3, duration: number): Tweener<Vec3>;
  /** Turns by angles around its own axes. Several of these add up. */
  doBlendableLocalRotateBy(by: Vec3, duration: number): Tweener<Vec3>;
  /** Adds to the scale. Several of these add up. */
  doBlendableScaleBy(by: number | Vec3, duration: number): Tweener<number | Vec3>;
}

declare module 'playcanvas' {
  interface GraphNode extends TransformTweens {}
}

type Axis = 'x' | 'y' | 'z';
type Space = 'world' | 'local';

function position(node: GraphNode, space: Space): VectorAccess {
  return space === 'world'
    ? { get: () => node.getPosition(), set: (value) => node.setPosition(value) }
    : { get: () => node.getLocalPosition(), set: (value) => node.setLocalPosition(value) };
}

function scale(node: GraphNode): VectorAccess {
  return { get: () => node.getLocalScale(), set: (value) => node.setLocalScale(value) };
}

/** One axis of a vector. The others are read each time, so other tweens can move them. */
function axisOf(access: VectorAccess, axis: Axis): Access<number, number> {
  const buffer = new Vec3();
  return {
    get: () => access.get()[axis],
    set(value) {
      buffer.copy(access.get())[axis] = value;
      access.set(buffer);
    },
  };
}

const toVector = (value: number | Vec3): Vec3 =>
  typeof value === 'number' ? new Vec3(value, value, value) : value;

function rotation(node: GraphNode, space: Space): { get(): Quat; set(value: Quat): void } {
  return space === 'world'
    ? { get: () => node.getRotation(), set: (value) => node.setRotation(value) }
    : { get: () => node.getLocalRotation(), set: (value) => node.setLocalRotation(value) };
}

/** Angles that are added to the rotation at the start. */
function addedAngles(
  { get, set }: { get(): Quat; set(value: Quat): void },
  around: 'outer' | 'own',
): VectorAccess {
  const start = new Quat();
  const added = new Quat();
  return {
    get() {
      start.copy(get());
      return new Vec3();
    },
    set(value) {
      added.setFromEulerAngles(value);
      set(around === 'outer' ? added.mul(start) : added.mul2(start, added));
    },
  };
}

function rotate(
  node: GraphNode,
  space: Space,
  end: Vec3,
  duration: number,
  mode: RotateMode = RotateMode.Fast,
): Tweener<Vec3> {
  switch (mode) {
    case RotateMode.LocalAxisAdd:
      return animate<Vec3, Vec3>(node, addedAngles(rotation(node, space), 'own'), end, duration);
    case RotateMode.WorldAxisAdd:
      return animate<Vec3, Vec3>(
        node,
        addedAngles(rotation(node, 'world'), 'outer'),
        end,
        duration,
      );
    case RotateMode.FastBeyond360: {
      const access: Access<Vec3, Vec3> =
        space === 'world'
          ? { get: () => node.getEulerAngles(), set: (value) => node.setEulerAngles(value) }
          : { get: () => node.getLocalEulerAngles(), set: (v) => node.setLocalEulerAngles(v) };
      return animate(node, access, end, duration);
    }
    default: {
      const convert = (angles: Vec3): Quat => new Quat().setFromEulerAngles(angles);
      return animate(node, { ...rotation(node, space), convert }, end, duration);
    }
  }
}

const seen = new Vec3();

/** The rotation in which a node faces a target. The one it has if it is at the target. */
function lookRotation(node: GraphNode, target: Vec3, ignore?: LookAxis, up = Vec3.UP): Quat {
  const from = node.getPosition();
  seen.copy(target);
  if (ignore) seen[ignore] = from[ignore];
  return facing(from, seen, up) ?? node.getRotation();
}

const positionOf = (target: LookTarget): Vec3 =>
  target instanceof GraphNode ? target.getPosition() : target;

/** Hands on only what changed since the last frame, so others can change the value too. */
function changes(add: (change: Vec3) => void): VectorAccess {
  const last = new Vec3();
  const change = new Vec3();
  return {
    get: () => last.set(0, 0, 0).clone(),
    set(value) {
      add(change.sub2(value, last));
      last.copy(value);
    },
  };
}

/** The same for angles, which cannot be subtracted. */
function turns(
  { get, set }: { get(): Quat; set(value: Quat): void },
  around: 'outer' | 'own',
): VectorAccess {
  const last = new Quat();
  const now = new Quat();
  const change = new Quat();
  return {
    get() {
      last.copy(Quat.IDENTITY);
      return new Vec3();
    },
    set(value) {
      now.setFromEulerAngles(value);
      last.invert();
      if (around === 'outer') set(change.mul2(now, last).mul(get()));
      else set(change.mul2(get(), last).mul(now));
      last.copy(now);
    },
  };
}

const tweens: TransformTweens & ThisType<GraphNode> = {
  doMove(end, duration) {
    return animate(this, position(this, 'world'), end, duration);
  },
  doMoveX(end, duration) {
    return animate(this, axisOf(position(this, 'world'), 'x'), end, duration);
  },
  doMoveY(end, duration) {
    return animate(this, axisOf(position(this, 'world'), 'y'), end, duration);
  },
  doMoveZ(end, duration) {
    return animate(this, axisOf(position(this, 'world'), 'z'), end, duration);
  },
  doLocalMove(end, duration) {
    return animate(this, position(this, 'local'), end, duration);
  },
  doLocalMoveX(end, duration) {
    return animate(this, axisOf(position(this, 'local'), 'x'), end, duration);
  },
  doLocalMoveY(end, duration) {
    return animate(this, axisOf(position(this, 'local'), 'y'), end, duration);
  },
  doLocalMoveZ(end, duration) {
    return animate(this, axisOf(position(this, 'local'), 'z'), end, duration);
  },

  doRotate(end, duration, mode) {
    return rotate(this, 'world', end, duration, mode);
  },
  doLocalRotate(end, duration, mode) {
    return rotate(this, 'local', end, duration, mode);
  },
  doRotateQuaternion(end, duration) {
    return animate(this, rotation(this, 'world'), end, duration);
  },
  doLocalRotateQuaternion(end, duration) {
    return animate(this, rotation(this, 'local'), end, duration);
  },
  doLookAt(target, duration, ignore, up) {
    const access: Access<Vec3, Quat> = {
      ...rotation(this, 'world'),
      convert: (at) => lookRotation(this, at, ignore, up).clone(),
      type: valueType(Quat.IDENTITY as Quat),
    };
    return animate(this, access, () => positionOf(target), duration);
  },
  doDynamicLookAt(target, duration, ignore, up) {
    const type = valueType(Quat.IDENTITY as Quat);
    const start = new Quat();
    const value = new Quat();
    const motion = new Motion(
      {
        begin: () => void start.copy(this.getRotation()),
        move: (share) => {
          const change = type.difference(start, lookRotation(this, positionOf(target), ignore, up));
          this.setRotation(type.blend(start, change, share, value));
        },
      },
      duration,
    );
    return bind(this, motion);
  },

  doScale(end, duration) {
    return animate(this, { ...scale(this), convert: toVector }, end, duration);
  },
  doScaleX(end, duration) {
    return animate(this, axisOf(scale(this), 'x'), end, duration);
  },
  doScaleY(end, duration) {
    return animate(this, axisOf(scale(this), 'y'), end, duration);
  },
  doScaleZ(end, duration) {
    return animate(this, axisOf(scale(this), 'z'), end, duration);
  },

  doJump(end, power, jumps, duration) {
    return bind(this, jump(position(this, 'world'), end, power, jumps, duration));
  },
  doLocalJump(end, power, jumps, duration) {
    return bind(this, jump(position(this, 'local'), end, power, jumps, duration));
  },

  doPath(points, duration, options) {
    const face = (at: Vec3, up: Vec3): void => {
      const turned = facing(this.getPosition(), at, up);
      if (turned) this.setRotation(turned);
    };
    const access = { ...position(this, 'world'), face, faceWorld: face };
    return bind(this, path(access, points, duration, options));
  },
  doLocalPath(points, duration, options) {
    const access = {
      ...position(this, 'local'),
      face: (at: Vec3, up: Vec3): void => {
        const turned = facing(this.getLocalPosition(), at, up);
        if (turned) this.setLocalRotation(turned);
      },
      faceWorld: (at: Vec3, up: Vec3): void => {
        const turned = facing(this.getPosition(), at, up);
        if (turned) this.setRotation(turned);
      },
    };
    return bind(this, path(access, points, duration, options));
  },

  doPunchPosition(amount, duration, vibrato, elasticity) {
    return bind(this, punch(position(this, 'local'), amount, duration, vibrato, elasticity));
  },
  doPunchRotation(amount, duration, vibrato, elasticity) {
    const access = addedAngles(rotation(this, 'local'), 'own');
    return bind(this, punch(access, amount, duration, vibrato, elasticity));
  },
  doPunchScale(amount, duration, vibrato, elasticity) {
    return bind(this, punch(scale(this), toVector(amount), duration, vibrato, elasticity));
  },
  doShakePosition(duration, strength, vibrato, randomness, fadeOut, mode) {
    const access = position(this, 'local');
    return bind(this, shake(access, duration, strength, vibrato, randomness, fadeOut, mode));
  },
  doShakeRotation(duration, strength = 90, vibrato, randomness, fadeOut, mode) {
    const access = addedAngles(rotation(this, 'local'), 'own');
    return bind(this, shake(access, duration, strength, vibrato, randomness, fadeOut, mode));
  },
  doShakeScale(duration, strength, vibrato, randomness, fadeOut, mode) {
    const access = scale(this);
    return bind(this, shake(access, duration, strength, vibrato, randomness, fadeOut, mode));
  },

  doBlendableMoveBy(by, duration) {
    const access = changes((change) => this.setPosition(change.add(this.getPosition())));
    return animate(this, access, by, duration);
  },
  doBlendableLocalMoveBy(by, duration) {
    const access = changes((change) => this.setLocalPosition(change.add(this.getLocalPosition())));
    return animate(this, access, by, duration);
  },
  doBlendableRotateBy(by, duration) {
    return animate(this, turns(rotation(this, 'world'), 'outer'), by, duration);
  },
  doBlendableLocalRotateBy(by, duration) {
    return animate(this, turns(rotation(this, 'local'), 'own'), by, duration);
  },
  doBlendableScaleBy(by, duration) {
    const access = changes((change) => this.setLocalScale(change.add(this.getLocalScale())));
    return animate(this, { ...access, convert: toVector }, by, duration);
  },
};

install(GraphNode.prototype, tweens);
