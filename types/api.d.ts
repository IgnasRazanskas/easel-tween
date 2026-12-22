import { type EaseInput } from './ease';
import { Sequence } from './sequence';
import { type TweenSettings } from './settings';
import type { Tween, TweenCallback } from './tween';
import type { Motion, Tweener } from './tweener';
import { type ShakeRandomness } from './types';
import { type Tweenable, type Widen } from './values';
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
    <K extends PropertyKey, V extends Tweenable>(target: {
        [P in K]: V | null | undefined;
    }, key: K, end: Widen<V>, duration: number): Tweener<Widen<V>>;
    /** For editors, to complete the names that can be animated. */
    <T extends object, K extends TweenableKey<T>>(target: T, key: K, end: Widen<NonNullable<T[K]>>, duration: number): Tweener<Widen<NonNullable<T[K]>>>;
    /** Never fits. It is there for editors, which can only complete the names on `this` with it. */
    <T extends object>(target: T, key: keyof T, end: never, duration: number): Tweener<Tweenable>;
}
/** What tweens are found by: an id, or the object they belong to. */
export type TweenFilter = string | number | object;
declare function find(filter: TweenFilter): Tween[];
/** Creates tweens of any value, and controls all tweens. */
export declare const tween: {
    /** What new tweens start with, and what applies to all tweens. */
    settings: TweenSettings;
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
    to<T extends Tweenable>(get: () => T, set: (value: Widen<T>) => void, end: Widen<T>, duration: number): Tweener<Widen<T>>;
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
    property: PropertyTween;
    /**
     * Goes from one value to another without animating anything itself.
     * @param from Where to start.
     * @param to Where to go.
     * @param duration Seconds.
     * @param onValue Gets the value each frame. Copy a vector or color to keep it.
     * @example
     * tween.virtual(0, 100, 2, (value) => console.log(value));
     */
    virtual<T extends Tweenable>(from: T, to: Widen<T>, duration: number, onValue: (value: Widen<T>) => void): Tweener<Widen<T>>;
    /** Creates an empty {@link Sequence}, which plays tweens one after another or together. */
    sequence(): Sequence;
    /**
     * Calls a function after some time. Kill the returned sequence to not have it called.
     * @param seconds How long to wait.
     * @param callback What to call.
     * @param independent Whether to ignore the `timeScale` of the app.
     * @example
     * tween.delayedCall(2, () => this.spawn()).setLink(this.entity);
     */
    delayedCall(seconds: number, callback: () => void, independent?: boolean): Sequence;
    /** Swings any `Vec3` in a direction and back, like a spring. See `doPunchPosition`. */
    punch(get: () => Vec3, set: (value: Vec3) => void, amount: Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
    /** Shakes any `Vec3`. See `doShakePosition`. */
    shake(get: () => Vec3, set: (value: Vec3) => void, duration: number, strength?: number | Vec3, vibrato?: number, randomness?: number, fadeOut?: boolean, mode?: ShakeRandomness): Motion;
    /**
     * A value between two others, along an ease, without a tween.
     * @param share How far, from 0 to 1.
     * @example
     * const height = tween.evaluate(0, 10, 0.5, Ease.OutBounce);
     */
    evaluate<T extends Tweenable>(from: T, to: Widen<T>, share: number, ease?: EaseInput, overshoot?: number, period?: number): Widen<T>;
    /** All tweens with an id, or that belong to an object. Not those inside a sequence. */
    find: typeof find;
    /** All tweens, playing or paused. Not those inside a sequence. */
    all(): Tween[];
    /** Whether a tween with an id, or of an object, is playing. */
    isTweening(filter: TweenFilter): boolean;
    /**
     * Kills the tweens with an id, or of an object.
     * @param complete Whether they go to their end first.
     * @example
     * tween.kill('intro');
     * tween.kill(this.entity);
     */
    kill(filter: TweenFilter, complete?: boolean): number;
    /** Kills all tweens. `except` is a list of ids and objects whose tweens stay. */
    killAll(complete?: boolean, except?: readonly TweenFilter[]): number;
    /** Takes the tweens with an id, or of an object, to their end. */
    complete(filter: TweenFilter, withCallbacks?: boolean): number;
    /** Takes all tweens to their end. */
    completeAll(withCallbacks?: boolean): number;
    /** Pauses the tweens with an id, or of an object. */
    pause(filter: TweenFilter): number;
    /** Pauses all tweens. */
    pauseAll(): number;
    /** Plays the tweens with an id, or of an object. */
    play(filter: TweenFilter): number;
    /** Plays all tweens. */
    playAll(): number;
    /** Pauses the tweens with an id, or of an object, that play, and plays the others. */
    togglePause(filter: TweenFilter): number;
    /** Pauses all tweens that play, and plays the others. */
    togglePauseAll(): number;
    /** Plays the tweens with an id, or of an object, towards their end. */
    playForward(filter: TweenFilter): number;
    /** Plays the tweens with an id, or of an object, towards their start. */
    playBackwards(filter: TweenFilter): number;
    /** Turns the tweens with an id, or of an object, around. */
    flip(filter: TweenFilter): number;
    /** Plays the tweens with an id, or of an object, from the start. */
    restart(filter: TweenFilter, includeDelay?: boolean): number;
    /** Plays all tweens from the start. */
    restartAll(includeDelay?: boolean): number;
    /** Takes the tweens with an id, or of an object, back to their start, and pauses them. */
    rewind(filter: TweenFilter, includeDelay?: boolean): number;
    /** Takes all tweens back to their start, and pauses them. */
    rewindAll(includeDelay?: boolean): number;
    /** Plays the tweens with an id, or of an object, back to their start. */
    smoothRewind(filter: TweenFilter): number;
    /** Takes the tweens with an id, or of an object, to a time in seconds. */
    goto(filter: TweenFilter, seconds: number, andPlay?: boolean): number;
    /**
     * Moves the tweens with `UpdateType.Manual`.
     * @param seconds How much time passes.
     * @param unscaledSeconds The same for tweens that ignore the `timeScale` of the app.
     */
    manualUpdate(seconds: number, unscaledSeconds?: number): void;
};
export type { TweenCallback };
