import { Mat4, Quat, Vec3 } from 'playcanvas';
import { PathType, ShakeRandomness } from './types';
import type { Place } from './tween';
import { Motion } from './tweener';

/** @internal How to read and write the position, rotation or scale that a motion changes. */
export interface VectorAccess {
  get(): Vec3;
  set(value: Vec3): void;
}

/** A list of offsets that a value is moved through, each at a share of the time. */
interface Frame {
  at: number;
  offset: Vec3;
}

/** Moves through offsets around the value at the start, and ends where it began. */
function offsets(access: VectorAccess, duration: number, frames: () => Frame[]): Motion {
  const start = new Vec3();
  const value = new Vec3();
  let list: Frame[] = [];
  return new Motion(
    {
      begin() {
        start.copy(access.get());
        list = frames();
      },
      move(share) {
        const next = list.findIndex(({ at }) => at >= share);
        const to = list[next < 0 ? list.length - 1 : next]!;
        const from = list[next - 1] ?? { at: 0, offset: Vec3.ZERO };
        const part = to.at > from.at ? (share - from.at) / (to.at - from.at) : 1;
        // Slow at each turn, so it does not look like a zigzag.
        const smooth = 1 - (1 - Math.min(1, Math.max(0, part))) ** 2;
        value.lerp(from.offset, to.offset, smooth);
        access.set(value.add(start));
      },
    },
    duration,
  ).setEase('Linear');
}

function countOf(vibrato: number, duration: number): number {
  return Math.max(2, Math.round(vibrato * duration));
}

/** @internal */
export function punch(
  access: VectorAccess,
  amount: Vec3,
  duration: number,
  vibrato = 10,
  elasticity = 1,
): Motion {
  const direction = amount.clone();
  const back = -Math.min(1, Math.max(0, elasticity));
  return offsets(access, duration, () => {
    const count = countOf(vibrato, duration);
    const total = (count * (count + 1)) / 2;
    let at = 0;
    return Array.from({ length: count }, (_, i) => {
      at += (i + 1) / total; // each swing takes a little longer
      const strength = (1 - i / count) * (i % 2 === 0 ? 1 : back);
      const isLast = i === count - 1;
      return {
        at: isLast ? 1 : at,
        offset: isLast ? new Vec3() : direction.clone().mulScalar(strength),
      };
    });
  });
}

/** @internal */
export function shake(
  access: VectorAccess,
  duration: number,
  strength: number | Vec3 = 1,
  vibrato = 10,
  randomness = 90,
  fadeOut = true,
  mode: ShakeRandomness = ShakeRandomness.Full,
  /** Whether a single strength shakes only left, right, up and down. */
  flat = false,
): Motion {
  const reach =
    typeof strength === 'number'
      ? new Vec3(strength, strength, flat ? 0 : strength)
      : strength.clone();
  return offsets(access, duration, () => {
    const count = countOf(vibrato, duration);
    const direction = new Vec3();
    let angle = Math.random() * 360;
    return Array.from({ length: count }, (_, i) => {
      const offset = new Vec3();
      if (i < count - 1) {
        // Each shake goes to about the other side of the one before it.
        const turn = Math.random() * randomness * (mode === ShakeRandomness.Harmonic ? 0.5 : 1);
        angle += 180 + (Math.random() < 0.5 ? -turn : turn);
        const radians = (angle * Math.PI) / 180;
        const depth = (Math.random() * 2 - 1) * Math.min(1, randomness / 90);
        direction.set(Math.cos(radians), Math.sin(radians), depth);
        const fade = fadeOut ? 1 - i / count : 1;
        offset.mul2(direction, reach).mulScalar(fade);
      }
      return { at: (i + 1) / count, offset };
    });
  });
}

/** @internal */
export function jump(
  access: VectorAccess,
  end: Vec3,
  power: number,
  jumps: number,
  duration: number,
): Motion {
  const target = end.clone();
  const start = new Vec3();
  const value = new Vec3();
  const count = Math.max(1, Math.floor(jumps));
  return new Motion(
    {
      begin: () => void start.copy(access.get()),
      move(share, increments) {
        const part = share >= 1 ? 0 : (share * count) % 1;
        value
          .sub2(target, start)
          .mulScalar(share + increments)
          .add(start);
        value.y += power * 4 * part * (1 - part);
        access.set(value);
      },
    },
    duration,
  ).setEase('Linear');
}

/** Options of `doPath` and `doLocalPath`. */
export interface PathOptions {
  /** The shape of the way through the points. Usually `PathType.CatmullRom`. */
  type?: PathType;
  /** Whether it goes back to where it started, after the last point. */
  closed?: boolean;
  /** Whether the points are added to the position at the start. */
  relative?: boolean;
  /**
   * What the front (-Z) of the object turns to: `true` for where it is going, or an entity or
   * position to keep looking at. Without it, the object does not turn.
   */
  lookAt?: boolean | Vec3 | { getPosition(): Vec3 };
  /** What is up for `lookAt`. Usually `Vec3.UP`. */
  up?: Vec3;
  /** Called with the index of each point that it passes. 0 is the start, 1 the first point given. */
  onWaypoint?: (index: number) => void;
}

/** A way through points at an even speed. Made by `doPath` and `doLocalPath`. */
export class PathMotion extends Motion {
  /** @internal */ _curve: Curve3 | undefined;

  /** How long the way is, in units. 0 until the tween starts, or `forceInit` is called. */
  get pathLength(): number {
    return this._curve?.length ?? 0;
  }

  /** The position at a share of the way, from 0 to 1. Null until the tween starts. */
  getPoint(share: number): Vec3 | null {
    return this._curve?.point(share, new Vec3()) ?? null;
  }

  /** Points along the way, for example to draw it. Empty until the tween starts. */
  getPoints(count = 50): Vec3[] {
    const curve = this._curve;
    if (!curve) return [];
    const last = Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) => curve.point(i / last, new Vec3()));
  }

  /** Goes to a point at once. 0 is the start, 1 the first point that was given. */
  gotoWaypoint(index: number, andPlay = false): this {
    const at = this.forceInit()._curve?.waypoints[index];
    // With an ease, the time at which it is there has to be searched for.
    if (at !== undefined) this.goto(this._timeAt(at) * this.duration, andPlay);
    return this;
  }
}

const STEPS_PER_SEGMENT = 24;

/** @internal A curve measured in small straight parts, to go along it at an even speed. */
export class Curve3 {
  readonly length: number;
  /** The share of the way at which each point is. */
  readonly waypoints: number[] = [0];
  private readonly _points: Vec3[];
  private readonly _distances: number[] = [0];

  constructor(start: Vec3, points: readonly Vec3[], type: PathType, closed: boolean) {
    this._points = [start.clone()];
    const ends: number[] = [];
    const segments =
      type === PathType.CubicBezier
        ? bezierSegments(start, points, closed)
        : pointSegments(start, points, type, closed);
    const steps = type === PathType.Linear ? 1 : STEPS_PER_SEGMENT;
    for (const segment of segments) {
      for (let i = 1; i <= steps; i++) this._points.push(segment(i / steps));
      ends.push(this._points.length - 1);
    }
    let distance = 0;
    for (let i = 1; i < this._points.length; i++) {
      distance += this._points[i]!.distance(this._points[i - 1]!);
      this._distances.push(distance);
    }
    this.length = distance;
    for (const end of ends) this.waypoints.push(distance ? this._distances[end]! / distance : 1);
  }

  /** The position at a share of the way. Goes on straight before the start and after the end. */
  point(share: number, out: Vec3): Vec3 {
    const i = this._segment(share);
    const from = this._distances[i - 1]!;
    const size = this._distances[i]! - from;
    const part = size > 0 ? (share * this.length - from) / size : 0;
    const a = this._points[i - 1]!;
    const b = this._points[i]!;
    return out.set(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part, a.z + (b.z - a.z) * part);
  }

  private _segment(share: number): number {
    const distance = share * this.length;
    let low = 1;
    let high = this._distances.length - 1;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (this._distances[middle]! < distance) low = middle + 1;
      else high = middle;
    }
    return low;
  }
}

type Segment = (t: number) => Vec3;

function pointSegments(
  start: Vec3,
  points: readonly Vec3[],
  type: PathType,
  closed: boolean,
): Segment[] {
  const all = [start, ...points];
  const count = all.length;
  const at = (i: number): Vec3 => {
    if (closed) return all[(i + count) % count]!;
    if (i >= 0 && i < count) return all[i]!;
    // Beyond the ends, as far as the point next to it, the other way.
    const edge = i < 0 ? 0 : count - 1;
    return new Vec3()
      .copy(all[edge]!)
      .mulScalar(2)
      .sub(all[i < 0 ? 1 : count - 2]!);
  };
  return Array.from({ length: closed ? count : count - 1 }, (_, i): Segment => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    if (type === PathType.Linear) return (t) => new Vec3().lerp(p1, p2, t);
    const axis = (key: 'x' | 'y' | 'z', t: number): number =>
      0.5 *
      (2 * p1[key] +
        (p2[key] - p0[key]) * t +
        (2 * p0[key] - 5 * p1[key] + 4 * p2[key] - p3[key]) * t * t +
        (3 * p1[key] - p0[key] - 3 * p2[key] + p3[key]) * t ** 3);
    return (t) => new Vec3(axis('x', t), axis('y', t), axis('z', t));
  });
}

function bezierSegments(start: Vec3, points: readonly Vec3[], closed: boolean): Segment[] {
  if (points.length === 0 || points.length % 3 !== 0) {
    throw new Error('A CubicBezier path needs three points for each part: end, control, control.');
  }
  const segments: Segment[] = [];
  let from = start;
  for (let i = 0; i < points.length; i += 3) {
    const [a, b, c, d] = [from, points[i + 1]!, points[i + 2]!, points[i]!];
    const axis = (key: 'x' | 'y' | 'z', t: number): number => {
      const u = 1 - t;
      return u ** 3 * a[key] + 3 * u * u * t * b[key] + 3 * u * t * t * c[key] + t ** 3 * d[key];
    };
    segments.push((t) => new Vec3(axis('x', t), axis('y', t), axis('z', t)));
    from = d;
  }
  const last = from;
  if (closed) segments.push((t) => new Vec3().lerp(last, start, t));
  return segments;
}

/** @internal What a path does to the object apart from moving it. */
export interface PathAccess extends VectorAccess {
  /** Turns to a position in the same space as the points. */
  face(target: Vec3, up: Vec3): void;
  /** Turns to a position in the world. */
  faceWorld(target: Vec3, up: Vec3): void;
}

/** @internal */
export function path(
  access: PathAccess,
  points: readonly Vec3[],
  duration: number,
  options: PathOptions = {},
): PathMotion {
  const {
    type = PathType.CatmullRom,
    closed = false,
    relative = false,
    lookAt,
    onWaypoint,
  } = options;
  const up = options.up ?? Vec3.UP;
  const given = points.map((point) => point.clone());
  if (given.length === 0) throw new Error('A path needs at least one point.');
  const value = new Vec3();
  const ahead = new Vec3();
  const loop = new Vec3();
  /** How many points are at or behind where it is. */
  let passed = 0;
  let last: Place = { cycle: 0, time: 0, reversed: false, complete: false, increments: 0 };
  const motion: PathMotion = new PathMotion(
    {
      begin() {
        const start = access.get().clone();
        const absolute = relative ? given.map((point) => new Vec3().add2(start, point)) : given;
        motion._curve = new Curve3(start, absolute, type, closed);
      },
      move(share, increments, place, silent) {
        const curve = motion._curve!;
        curve.point(share, value);
        curve.point(1, loop).sub(curve.point(0, ahead)).mulScalar(increments);
        access.set(value.add(loop));
        if (lookAt === true) {
          const forwards = share < 1;
          curve.point(forwards ? Math.min(1, share + 0.002) : 1.002, ahead).add(loop);
          if (ahead.distance(value) > 1e-6) access.face(ahead, up);
        } else if (lookAt) {
          access.faceWorld(lookAt instanceof Vec3 ? lookAt : lookAt.getPosition(), up);
        }
        if (!onWaypoint) return;
        const now = curve.waypoints.filter((at) => at <= share + 1e-9).length;
        const previous = last;
        last = place;
        if (silent || place.cycle < previous.cycle) {
          passed = share > 0 ? now : 0;
          return;
        }
        const goTo = (count: number): void => {
          while (passed < count) onWaypoint(passed++);
          while (passed > count) onWaypoint(--passed);
        };
        if (place.cycle > previous.cycle) {
          // It went past the end of a loop between two frames.
          goTo(previous.reversed ? 1 : curve.waypoints.length);
          if (!place.reversed && !previous.reversed) passed = 0;
        }
        goTo(now);
      },
    },
    duration,
  );
  return motion.setEase('Linear');
}

const rotation = new Quat();
const matrix = new Mat4();
const direction = new Vec3();
const side = new Vec3();

/** @internal The rotation whose front (-Z) points from one position to another. Null if they are the same. */
export function facing(from: Vec3, to: Vec3, up: Vec3): Quat | null {
  direction.sub2(to, from);
  if (direction.lengthSq() < 1e-12) return null;
  // Straight up or down, any side will do.
  const isAlong = side.cross(direction.normalize(), up).lengthSq() < 1e-10;
  const sideways = Math.abs(direction.z) < 0.9 ? Vec3.BACK : Vec3.UP;
  return rotation.setFromMat4(matrix.setLookAt(from, to, isAlong ? sideways : up));
}
