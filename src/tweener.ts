import { type EaseInput, isFlash, resolveEase } from './ease';
import { settings } from './settings';
import { type Place, SILENT, Tween } from './tween';
import { valueType, type ValueType } from './values';

/** A tween with an ease: a {@link Tweener} or a {@link Motion}. */
export abstract class EasedTween extends Tween {
  private _ease = resolveEase(settings.ease);
  private _overshoot = settings.overshoot;
  private _period = settings.period;

  /**
   * Sets how it accelerates and slows down.
   * @param ease A name from `Ease`, a PlayCanvas `Curve`, or a function from 0–1 to 0–1.
   * @param overshoot How far `Back` eases go too far (1.70158), how high `Elastic` ones swing (at
   *   least 1), or how many flashes `Flash` eases have.
   * @param period How long the swings of `Elastic` eases are (0.3), or how much `Flash` eases
   *   weaken, from -1 to 1.
   * @example
   * this.entity.doScale(1.5, 0.4).setEase(Ease.OutBack);
   */
  setEase(ease: EaseInput, overshoot?: number, period?: number): this {
    this._ease = resolveEase(ease);
    this._overshoot = overshoot ?? (isFlash(ease) ? 2 : settings.overshoot);
    this._period = period ?? settings.period;
    return this;
  }

  /** @internal */
  override _apply(place: Place, flags: number): void {
    const { time, reversed, complete, increments } = place;
    const length = this._length;
    let passed = length > 0 ? time / length : Number(complete);
    if (reversed) passed = 1 - passed;
    this._move(this._easeAt(passed), increments, place, (flags & SILENT) !== 0);
  }

  /** @internal The first time, from 0 to 1, at which it is a share of the way. */
  _timeAt(share: number): number {
    const steps = 100;
    let high = 0;
    while (high < steps && this._easeAt(high / steps) < share) high++;
    let [from, to] = [Math.max(0, high - 1) / steps, high / steps];
    for (let i = 0; i < 30; i++) {
      const middle = (from + to) / 2;
      if (this._easeAt(middle) < share) from = middle;
      else to = middle;
    }
    return to;
  }

  private _easeAt(time: number): number {
    return this._ease(time, this._overshoot, this._period);
  }

  /** @internal Moves to a share of the way, after whole loops of it. */
  protected abstract _move(share: number, increments: number, place: Place, silent: boolean): void;
}

/** @internal */
export interface MotionSteps {
  /** Reads where to start. */
  begin(): void;
  move(share: number, increments: number, place: Place, silent: boolean): void;
}

/** A tween along a way that is more than a start and an end: jumps, paths, shakes and punches. */
export class Motion extends EasedTween {
  private readonly _steps: MotionSteps;

  /** @internal */
  constructor(steps: MotionSteps, duration: number) {
    super(duration, 'Tweeners');
    this._steps = steps;
  }

  /** @internal */
  override _initialize(): void {
    this._steps.begin();
  }

  /** @internal */
  protected override _move(...args: Parameters<MotionSteps['move']>): void {
    this._steps.move(...args);
  }
}

/** @internal How to read and write what a tweener animates. */
export interface Access<Input, Value> {
  get(): Value;
  set(value: Value): void;
  /** Only needed for values that are written another way than they are animated. */
  convert?(input: Input): Value;
  /** Only needed if the usual way to calculate with the values does not fit. */
  type?: ValueType<Value>;
}

/** Options of {@link Tweener.from}. */
export interface FromOptions {
  /** Whether to go to the start at once, also if there is a delay. Usually true. */
  immediate?: boolean;
  /** Whether the value is added to the current one. */
  relative?: boolean;
}

/**
 * A tween of one value from a start to an end. The start is read when the tween starts, after its
 * delay, so it goes on from wherever the value is then.
 */
export class Tweener<Input = unknown> extends EasedTween {
  private readonly _access: Access<Input, unknown>;
  private readonly _type: ValueType<unknown>;
  private _start: unknown;
  /** The end as it was given, until the tween starts. Then what it is. */
  private _end: unknown;
  private _change: unknown;
  private _buffer: unknown;
  private _relative = false;
  private _swap = false;
  private _speed: number | undefined;
  private _snap = false;

  /** @internal */
  constructor(access: Access<Input, never>, end: Input | (() => Input), duration: number) {
    super(duration, 'Tweeners');
    this._access = access as unknown as Access<Input, unknown>;
    // Functions are for ends that are only known when the tween starts.
    const value = typeof end === 'function' ? undefined : this._read(end as Input);
    this._type = this._access.type ?? valueType(value ?? this._access.get());
    this._end = value === undefined ? end : this._type.copy(value);
  }

  /** Adds the end to the start: `doMoveX(2, 1).setRelative()` moves by 2 instead of to 2. */
  setRelative(relative = true): this {
    if (this._start !== undefined) {
      console.warn('tween: call setRelative before from, or use from({ relative: true }).');
    } else if (this._canSet('setRelative')) this._relative = relative;
    return this;
  }

  /**
   * Makes the duration a speed, in units (or degrees, or characters) per second. Inside a sequence
   * the time it takes is measured when it is added.
   * @example
   * this.entity.doMove(target, 3).setSpeedBased(); // 3 units per second
   */
  setSpeedBased(speedBased = true): this {
    if (this._canSet('setSpeedBased')) this._speed = speedBased ? this._length : undefined;
    return this;
  }

  /** Rounds the value to whole numbers all the way. */
  setSnapping(snapping = true): this {
    this._snap = snapping;
    return this;
  }

  /** Plays from the given end to the current value, instead of the other way around. */
  from(options?: FromOptions): this;
  /**
   * Plays from another value than the current one.
   * @example
   * this.entity.doScale(1, 0.5).from(0);
   */
  from(start: Input, options?: FromOptions): this;
  from(first?: Input | FromOptions, second?: FromOptions): this {
    if (!this._canSet('from')) return this;
    const hasStart = second !== undefined || (first !== undefined && !isFromOptions(first));
    const { immediate = true, relative = this._relative } =
      (hasStart ? second : (first as FromOptions | undefined)) ?? {};
    const { _access: access, _type: type } = this;
    this._guard(() => {
      if (hasStart) {
        const start = this._read(first as Input);
        this._start = relative ? type.add(access.get(), start) : type.copy(start);
        this._relative = false;
        if (relative) this._end = type.add(type.copy(access.get()), this._resolveEnd());
      } else if (immediate) {
        this._relative = relative;
        this._swapEnds();
      } else {
        this._relative = relative;
        this._swap = true;
      }
      if (immediate) access.set(this._start);
    }, true);
    return this;
  }

  /**
   * Changes the end while it plays, and starts over from there.
   * @param end The new end.
   * @param options `duration` changes how long it takes. `fromCurrent` starts from the value as
   *   it is now, instead of from the old start.
   * @example
   * // Follow the pointer
   * this.follow.changeEndValue(pointer, { fromCurrent: true });
   */
  changeEndValue(end: Input, options: { duration?: number; fromCurrent?: boolean } = {}): this {
    return this._changeTo(undefined, end, options.duration, options.fromCurrent);
  }

  /** Changes the start while it plays, and starts over from there. */
  changeStartValue(start: Input, options: { duration?: number } = {}): this {
    return this._changeTo(start, undefined, options.duration);
  }

  /** Changes the start and the end while it plays, and starts over. */
  changeValues(start: Input, end: Input, options: { duration?: number } = {}): this {
    return this._changeTo(start, end, options.duration);
  }

  /** @internal */
  override _measure(): void {
    if (this._speed === undefined) return;
    const { _access: access, _type: type } = this;
    this._guard(() => {
      const start = this._start ?? type.copy(access.get());
      const end = this._resolveEnd();
      const change = this._relative ? end : type.difference(start, end);
      this._setSpeed(type.length(change));
    }, true);
  }

  /** @internal */
  override _initialize(): void {
    const { _access: access, _type: type } = this;
    if (this._swap) this._swapEnds();
    this._start ??= type.copy(access.get());
    const end = this._resolveEnd();
    this._end = this._relative ? type.add(this._start, end) : end;
    this._relative = false;
    this._update();
  }

  /** @internal */
  protected override _move(share: number, increments: number): void {
    const { _type: type } = this;
    let value = type.blend(this._start, this._change, share + increments, this._buffer);
    if (this._snap && type.round) value = type.round(value);
    this._access.set(value);
  }

  private _read(input: Input): unknown {
    return this._access.convert ? this._access.convert(input) : input;
  }

  private _resolveEnd(): unknown {
    if (typeof this._end === 'function') this._end = this._read((this._end as () => Input)());
    return this._end;
  }

  /** The current value becomes the end, and the end the start. */
  private _swapEnds(): void {
    const { _type: type } = this;
    const current = type.copy(this._access.get());
    const end = this._resolveEnd();
    this._start = this._relative ? type.add(current, end) : end;
    this._end = current;
    this._relative = false;
    this._swap = false;
  }

  /** Works out what follows from the start and the end. */
  private _update(): void {
    this._change = this._type.difference(this._start, this._end);
    this._buffer ??= this._type.copy(this._start);
    if (this._speed !== undefined) this._setSpeed(this._type.length(this._change));
  }

  private _setSpeed(distance: number): void {
    if (this._parent) return; // the sequence has planned with the time it was told
    this._length = this._speed! > 0 ? distance / this._speed! : 0;
  }

  private _changeTo(
    start: Input | undefined,
    end: Input | undefined,
    duration?: number,
    fromCurrent = false,
  ): this {
    if (!this.isActive || this._parent) return this;
    const { _type: type } = this;
    this.forceInit();
    if (!this.isActive) return this;
    this._guard(() => {
      if (start !== undefined) this._start = type.copy(this._read(start));
      else if (fromCurrent) this._start = type.copy(this._access.get());
      if (end !== undefined) this._end = type.copy(this._read(end));
      if (duration !== undefined) {
        if (this._speed === undefined) this._length = Math.max(0, duration);
        else this._speed = duration;
      }
      this._update();
      this._toStart(false);
    }, true);
    return this;
  }
}

function isFromOptions(value: unknown): value is FromOptions {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).every((key) => key === 'immediate' || key === 'relative')
  );
}
