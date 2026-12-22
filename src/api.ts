import { type EaseInput, resolveEase } from './ease';
import { activeTweens, updateTweens } from './manager';
import { type VectorAccess, punch, shake } from './motion';
import { Sequence } from './sequence';
import { settings, type TweenSettings } from './settings';
import { animate } from './shortcuts/shared';
import type { Tween, TweenCallback } from './tween';
import type { Motion, Tweener } from './tweener';
import { type ShakeRandomness, UpdateType } from './types';
import { type Tweenable, valueType, type Widen } from './values';
import type { Vec3 } from 'playcanvas';

/** The properties of an object that a tween can animate. */
export type TweenableKey<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends Tweenable ? K : never;
}[keyof T];

/** Animates a property of an object. */
export interface PropertyTween {
  /**
   * Animates a property of an object.
   * @param target The object, which `tween.kill(target)` finds the tween by.
   * @param key The name of the property.
   * @param end Where to go.
   * @param duration Seconds.
   * @example
   * tween.property(this, 'speed', 10, 0.5);
   * tween.property(this.app.scene, 'exposure', 2, 1);
   */
  <K extends PropertyKey, V extends Tweenable>(
    target: { [P in K]: V | null | undefined },
    key: K,
    end: Widen<V>,
    duration: number,
  ): Tweener<Widen<V>>;
  /** For editors, to complete the names that can be animated. */
  <T extends object, K extends TweenableKey<T>>(
    target: T,
    key: K,
    end: Widen<NonNullable<T[K]>>,
    duration: number,
  ): Tweener<Widen<NonNullable<T[K]>>>;
  /** Never fits. It is there for editors, which can only complete the names on `this` with it. */
  <T extends object>(target: T, key: keyof T, end: never, duration: number): Tweener<Tweenable>;
}

function property(
  target: object,
  key: string,
  end: Tweenable,
  duration: number,
): Tweener<Tweenable> {
  const object = target as Record<string, Tweenable>;
  const set = (value: Tweenable): void => {
    const current = object[key] as { copy?(from: unknown): void } | undefined;
    // A plain field keeps its own vector. Others get a new one, as they might hold on to it.
    if (typeof value !== 'object') object[key] = value;
    else if (Object.hasOwn(target, key) && current?.copy) current.copy(value);
    else object[key] = valueType<Tweenable>(value).copy(value);
  };
  return animate<Tweenable, Tweenable>(target, { get: () => object[key]!, set }, end, duration);
}

/** What tweens are found by: an id, or the object they belong to. */
export type TweenFilter = string | number | object;

function find(filter: TweenFilter): Tween[] {
  return activeTweens().filter((tween) => tween.id === filter || tween.target === filter);
}

/** Does something with each tween that matches, and returns how many those are. */
function each(tweens: Tween[], run: (tween: Tween) => void): number {
  tweens.forEach(run);
  return tweens.length;
}

/** Creates tweens of any value, and controls all tweens. */
export const tween = {
  /** What new tweens start with, and what applies to all tweens. */
  settings: settings as TweenSettings,

  // --- Creating ---

  /**
   * Animates any value, through a function that reads it and one that writes it. The value is a
   * number, string, `Vec2`, `Vec3`, `Vec4`, `Quat` or `Color`.
   * @param get Returns the value. Called when the tween starts.
   * @param set Gets the value each frame. Copy a vector or color to keep it.
   * @param end Where to go.
   * @param duration Seconds.
   * @example
   * tween.to(() => this.fuel, (value) => (this.fuel = value), 100, 2);
   */
  to<T extends Tweenable>(
    get: () => T,
    set: (value: Widen<T>) => void,
    end: Widen<T>,
    duration: number,
  ): Tweener<Widen<T>> {
    return animate(undefined, { get: get as () => unknown as () => Widen<T>, set }, end, duration);
  },

  /**
   * Animates a property of an object.
   * @param target The object, which `tween.kill(target)` finds the tween by.
   * @param key The name of the property.
   * @param end Where to go.
   * @param duration Seconds.
   * @example
   * tween.property(this, 'speed', 10, 0.5);
   * tween.property(this.app.scene, 'exposure', 2, 1);
   */
  property: property as PropertyTween,

  /**
   * Goes from one value to another without animating anything itself.
   * @param from Where to start.
   * @param to Where to go.
   * @param duration Seconds.
   * @param onValue Gets the value each frame. Copy a vector or color to keep it.
   * @example
   * tween.virtual(0, 100, 2, (value) => console.log(value));
   */
  virtual<T extends Tweenable>(
    from: T,
    to: Widen<T>,
    duration: number,
    onValue: (value: Widen<T>) => void,
  ): Tweener<Widen<T>> {
    return animate(undefined, { get: () => from as Widen<T>, set: onValue }, to, duration);
  },

  /** Creates an empty {@link Sequence}, which plays tweens one after another or together. */
  sequence(): Sequence {
    return new Sequence();
  },

  /**
   * Calls a function after some time. Kill the returned sequence to not have it called.
   * @param seconds How long to wait.
   * @param callback What to call.
   * @param independent Whether to ignore the `timeScale` of the app.
   * @example
   * tween.delayedCall(2, () => this.spawn()).setLink(this.entity);
   */
  delayedCall(seconds: number, callback: () => void, independent = false): Sequence {
    return new Sequence()
      .appendInterval(seconds)
      .appendCallback(() => callback())
      .setUpdate(independent);
  },

  /** Swings any `Vec3` in a direction and back, like a spring. See `doPunchPosition`. */
  punch(
    get: () => Vec3,
    set: (value: Vec3) => void,
    amount: Vec3,
    duration: number,
    vibrato = 10,
    elasticity = 1,
  ): Motion {
    const access: VectorAccess = { get, set };
    return punch(access, amount, duration, vibrato, elasticity);
  },

  /** Shakes any `Vec3`. See `doShakePosition`. */
  shake(
    get: () => Vec3,
    set: (value: Vec3) => void,
    duration: number,
    strength: number | Vec3 = 1,
    vibrato = 10,
    randomness = 90,
    fadeOut = true,
    mode?: ShakeRandomness,
  ): Motion {
    return shake({ get, set }, duration, strength, vibrato, randomness, fadeOut, mode);
  },

  /**
   * A value between two others, along an ease, without a tween.
   * @param share How far, from 0 to 1.
   * @example
   * const height = tween.evaluate(0, 10, 0.5, Ease.OutBounce);
   */
  evaluate<T extends Tweenable>(
    from: T,
    to: Widen<T>,
    share: number,
    ease: EaseInput = settings.ease,
    overshoot = settings.overshoot,
    period = settings.period,
  ): Widen<T> {
    const type = valueType(to);
    const start = type.copy(from as Widen<T>);
    const change = type.difference(start, to);
    return type.blend(start, change, resolveEase(ease)(share, overshoot, period), type.copy(to));
  },

  // --- Finding ---

  /** All tweens with an id, or that belong to an object. Not those inside a sequence. */
  find,

  /** All tweens, playing or paused. Not those inside a sequence. */
  all(): Tween[] {
    return activeTweens();
  },

  /** Whether a tween with an id, or of an object, is playing. */
  isTweening(filter: TweenFilter): boolean {
    return find(filter).some((item) => item.isPlaying);
  },

  // --- Controlling. Each returns how many tweens there were. ---

  /**
   * Kills the tweens with an id, or of an object.
   * @param complete Whether they go to their end first.
   * @example
   * tween.kill('intro');
   * tween.kill(this.entity);
   */
  kill(filter: TweenFilter, complete = false): number {
    return each(find(filter), (item) => item.kill(complete));
  },
  /** Kills all tweens. `except` is a list of ids and objects whose tweens stay. */
  killAll(complete = false, except: readonly TweenFilter[] = []): number {
    const kept = new Set(except.flatMap(find));
    return each(
      activeTweens().filter((item) => !kept.has(item)),
      (item) => item.kill(complete),
    );
  },
  /** Takes the tweens with an id, or of an object, to their end. */
  complete(filter: TweenFilter, withCallbacks = false): number {
    return each(find(filter), (item) => item.complete(withCallbacks));
  },
  /** Takes all tweens to their end. */
  completeAll(withCallbacks = false): number {
    return each(activeTweens(), (item) => item.complete(withCallbacks));
  },
  /** Pauses the tweens with an id, or of an object. */
  pause(filter: TweenFilter): number {
    return each(find(filter), (item) => item.pause());
  },
  /** Pauses all tweens. */
  pauseAll(): number {
    return each(activeTweens(), (item) => item.pause());
  },
  /** Plays the tweens with an id, or of an object. */
  play(filter: TweenFilter): number {
    return each(find(filter), (item) => item.play());
  },
  /** Plays all tweens. */
  playAll(): number {
    return each(activeTweens(), (item) => item.play());
  },
  /** Pauses the tweens with an id, or of an object, that play, and plays the others. */
  togglePause(filter: TweenFilter): number {
    return each(find(filter), (item) => item.togglePause());
  },
  /** Pauses all tweens that play, and plays the others. */
  togglePauseAll(): number {
    return each(activeTweens(), (item) => item.togglePause());
  },
  /** Plays the tweens with an id, or of an object, towards their end. */
  playForward(filter: TweenFilter): number {
    return each(find(filter), (item) => item.playForward());
  },
  /** Plays the tweens with an id, or of an object, towards their start. */
  playBackwards(filter: TweenFilter): number {
    return each(find(filter), (item) => item.playBackwards());
  },
  /** Turns the tweens with an id, or of an object, around. */
  flip(filter: TweenFilter): number {
    return each(find(filter), (item) => item.flip());
  },
  /** Plays the tweens with an id, or of an object, from the start. */
  restart(filter: TweenFilter, includeDelay = true): number {
    return each(find(filter), (item) => item.restart(includeDelay));
  },
  /** Plays all tweens from the start. */
  restartAll(includeDelay = true): number {
    return each(activeTweens(), (item) => item.restart(includeDelay));
  },
  /** Takes the tweens with an id, or of an object, back to their start, and pauses them. */
  rewind(filter: TweenFilter, includeDelay = true): number {
    return each(find(filter), (item) => item.rewind(includeDelay));
  },
  /** Takes all tweens back to their start, and pauses them. */
  rewindAll(includeDelay = true): number {
    return each(activeTweens(), (item) => item.rewind(includeDelay));
  },
  /** Plays the tweens with an id, or of an object, back to their start. */
  smoothRewind(filter: TweenFilter): number {
    return each(find(filter), (item) => item.smoothRewind());
  },
  /** Takes the tweens with an id, or of an object, to a time in seconds. */
  goto(filter: TweenFilter, seconds: number, andPlay = false): number {
    return each(find(filter), (item) => item.goto(seconds, andPlay));
  },

  /**
   * Moves the tweens with `UpdateType.Manual`.
   * @param seconds How much time passes.
   * @param unscaledSeconds The same for tweens that ignore the `timeScale` of the app.
   */
  manualUpdate(seconds: number, unscaledSeconds = seconds): void {
    updateTweens(UpdateType.Manual, seconds, unscaledSeconds);
  },
};

export type { TweenCallback };
