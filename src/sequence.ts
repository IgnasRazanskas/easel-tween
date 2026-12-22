import { releaseTween } from './manager';
import { type Place, SILENT, SKIP_INSERTED, Tween, type TweenCallback } from './tween';
import { LoopType } from './types';

type Item = { start: number; end: number } & (
  | { tween: Tween; scale: number; callback?: undefined }
  | { tween?: undefined; callback: TweenCallback<Sequence> }
);

/**
 * Plays tweens one after another or at the same time, as if they were one tween. Sequences can be
 * put in other sequences. Create one with `tween.sequence()`.
 *
 * Add everything before it starts. What is in a sequence is controlled by it: it cannot be played
 * or paused on its own, and cannot repeat forever.
 * @example
 * tween
 *   .sequence()
 *   .append(this.entity.doMoveY(2, 0.5))
 *   .join(this.entity.doScale(1.5, 0.5))
 *   .appendInterval(1)
 *   .appendCallback(() => this.entity.sound.play('land'))
 *   .setLoops(2, LoopType.Yoyo);
 */
export class Sequence extends Tween {
  private _items: Item[] = [];
  /** Where the last item starts, for `join`. */
  private _lastStart = 0;
  private _cycle = 0;
  private _time = 0;
  /** Whether it has not moved since it is at the start, so a callback there is still due. */
  private _fresh = true;
  /** Counts moves, to notice that a callback moved the sequence itself. */
  private _moves = 0;

  /** @internal */
  constructor() {
    super(0, 'Sequences');
  }

  /** Adds a tween at the end. */
  append(tween: Tween): this {
    return this._add(tween, this._length);
  }

  /** Adds a tween that starts together with the last one that was added. */
  join(tween: Tween): this {
    return this._add(tween, this._lastStart);
  }

  /** Adds a tween at a time in seconds, over what is there already. */
  insert(time: number, tween: Tween): this {
    return this._add(tween, Math.max(0, time));
  }

  /** Adds a tween at the start, and moves everything else back. */
  prepend(tween: Tween): this {
    if (!this._accepts(tween)) return this;
    this._shift(this._timeOf(tween));
    return this._add(tween, 0);
  }

  /** Adds a pause at the end. */
  appendInterval(seconds: number): this {
    if (!this._canSet('appendInterval')) return this;
    this._lastStart = this._length;
    this._length += Math.max(0, seconds);
    return this;
  }

  /** Adds a pause at the start. */
  prependInterval(seconds: number): this {
    if (this._canSet('prependInterval')) this._shift(Math.max(0, seconds));
    return this;
  }

  /** Calls a function at the end of what was added so far. */
  appendCallback(callback: TweenCallback<Sequence>): this {
    return this.insertCallback(this._length, callback);
  }

  /** Calls a function when the last tween that was added starts. */
  joinCallback(callback: TweenCallback<Sequence>): this {
    return this.insertCallback(this._lastStart, callback);
  }

  /** Calls a function at the start. */
  prependCallback(callback: TweenCallback<Sequence>): this {
    if (this._canSet('prependCallback')) {
      this._items.unshift({ start: 0, end: 0, callback });
    }
    return this;
  }

  /**
   * Calls a function at a time in seconds. It is called in each loop, and also when the sequence
   * plays backwards over it.
   */
  insertCallback(time: number, callback: TweenCallback<Sequence>): this {
    if (!this._canSet('insertCallback')) return this;
    const start = Math.max(0, time);
    this._insert({ start, end: start, callback });
    return this;
  }

  /** Stops for good, with all tweens inside. */
  override kill(complete = false): void {
    if (!this.isActive) return;
    super.kill(complete);
    if (this.isActive) return;
    const items = this._items;
    this._items = [];
    for (const { tween } of items) tween?.kill();
  }

  /** @internal */
  override _skipLoops(time: number): void {
    this._cycle = 0;
    this._time = time;
  }

  /** @internal The tweens inside read their values when it is their turn. */
  override _initialize(): void {}

  /** @internal */
  override _apply({ cycle, time, increments }: Place, flags: number): void {
    const move = ++this._moves;
    const inside = increments;
    const incremental = this._loopKind === LoopType.Incremental;
    // Values add up over loops only if the sequence does. A parent can add to that.
    const incrementsOf = (loop: number): number => (incremental ? inside - cycle + loop : inside);
    let loop = this._cycle;
    let from = this._time;
    let fresh = this._fresh;
    this._cycle = cycle;
    this._time = time;
    this._fresh = false;
    if ((flags & SILENT) !== 0 && !incremental && loop !== cycle) {
      // Without callbacks, all loops are the same but for their direction.
      if (this._loopKind === LoopType.Yoyo && (cycle - loop) % 2 !== 0) from = this._length - from;
      loop = cycle;
      fresh = false;
    }
    const run = (to: number): boolean => {
      this._run(loop, from, to, fresh, incrementsOf(loop), flags, move);
      return this.isActive && this._moves === move;
    };
    while (loop < cycle) {
      if (!run(this._length)) return;
      loop++;
      from = 0;
      fresh = this._loopKind !== LoopType.Yoyo;
      if (fresh) this._run(loop, this._length, 0, false, incrementsOf(loop), SILENT, move);
    }
    while (loop > cycle) {
      if (!run(0)) return;
      loop--;
      from = this._length;
      fresh = this._loopKind !== LoopType.Yoyo;
      if (fresh) this._run(loop, 0, this._length, false, incrementsOf(loop), SILENT, move);
    }
    if (!run(time)) return;
    if (this.fullPosition === 0 && !this.isComplete) this._fresh = true;
  }

  /** Moves within one loop. Loops that play backwards count their time from the end. */
  private _run(
    loop: number,
    first: number,
    last: number,
    fresh: boolean,
    increments: number,
    flags: number,
    move: number,
  ): void {
    const reversed = this._loopKind === LoopType.Yoyo && loop % 2 === 1;
    const from = reversed ? this._length - first : first;
    const to = reversed ? this._length - last : last;
    const forwards = reversed ? last <= first && last !== first : last >= first;
    const withCallbacks = (flags & (SILENT | SKIP_INSERTED)) === 0;
    const items = forwards ? this._items : [...this._items].reverse();
    for (const item of items) {
      const { start, end, tween, callback } = item;
      if (!this.isActive || this._moves !== move) return;
      if (callback) {
        const passed = forwards ? start > from && start <= to : start < from && start >= to;
        if (withCallbacks && (passed || (fresh && start === from))) {
          this._guard(() => callback(this));
        }
      } else if (forwards) {
        if (start <= to && end >= from) {
          this._seekInside(
            tween,
            to >= end ? Infinity : (to - start) * item.scale,
            flags,
            increments,
          );
        }
      } else if (end >= to && start <= from && tween.isInitialized) {
        this._seekInside(tween, to <= start ? -1 : (to - start) * item.scale, flags, increments);
      }
    }
  }

  private _seekInside(tween: Tween, to: number, flags: number, increments: number): void {
    // Leaves alone what is where it should be, so that tweens of the same value do not fight.
    const settled =
      tween.isInitialized &&
      (to === Infinity
        ? tween.isComplete
        : to < 0
          ? tween.fullPosition === 0 && !tween.isComplete
          : tween.fullPosition === to && !tween.isComplete);
    if (!settled || increments !== 0) tween._seek(to, flags, increments);
  }

  private _accepts(tween: Tween): boolean {
    if (!this._canSet('Adding a tween')) return false;
    if (tween !== this && tween.isActive && !tween._parent && !tween.isInitialized) return true;
    console.warn('tween: only a new tween can be added to a sequence.');
    return false;
  }

  /** How long a tween takes inside the sequence, with its delay and all loops. */
  private _timeOf(tween: Tween): number {
    tween._measure();
    if (tween.fullDuration === Infinity) {
      console.warn('tween: a tween inside a sequence cannot repeat forever. It plays once.');
      tween.setLoops(1);
    }
    return tween.delay + tween.fullDuration / scaleOf(tween);
  }

  private _add(tween: Tween, time: number): this {
    if (!this._accepts(tween)) return this;
    const end = time + this._timeOf(tween);
    if (!tween.isActive) return this; // its value could not be read
    releaseTween(tween);
    tween._parent = this;
    this._lastStart = time;
    this._length = Math.max(this._length, end);
    this._insert({ start: time + tween.delay, end, tween, scale: scaleOf(tween) });
    return this;
  }

  /** Keeps the items in the order they start in, and otherwise as they were added. */
  private _insert(item: Item): void {
    const next = this._items.findIndex(({ start }) => start > item.start);
    this._items.splice(next < 0 ? this._items.length : next, 0, item);
    this._length = Math.max(this._length, item.end);
    if (item.callback) this._lastStart = item.start;
  }

  private _shift(seconds: number): void {
    for (const item of this._items) {
      item.start += seconds;
      item.end += seconds;
    }
    this._lastStart += seconds;
    this._length += seconds;
  }
}

/** The speed of a tween inside a sequence is that when it was added. */
function scaleOf(tween: Tween): number {
  return tween.timeScale > 0 ? tween.timeScale : 1;
}
