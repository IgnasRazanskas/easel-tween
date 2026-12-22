import { type EaseInput } from './ease';
import { Tween } from './tween';
/** A tween with an ease: a {@link Tweener} or a {@link Motion}. */
export declare abstract class EasedTween extends Tween {
    private _ease;
    private _overshoot;
    private _period;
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
    setEase(ease: EaseInput, overshoot?: number, period?: number): this;
    private _easeAt;
}
/** A tween along a way that is more than a start and an end: jumps, paths, shakes and punches. */
export declare class Motion extends EasedTween {
    private readonly _steps;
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
export declare class Tweener<Input = unknown> extends EasedTween {
    private readonly _access;
    private readonly _type;
    private _start;
    /** The end as it was given, until the tween starts. Then what it is. */
    private _end;
    private _change;
    private _buffer;
    private _relative;
    private _swap;
    private _speed;
    private _snap;
    /** Adds the end to the start: `doMoveX(2, 1).setRelative()` moves by 2 instead of to 2. */
    setRelative(relative?: boolean): this;
    /**
     * Makes the duration a speed, in units (or degrees, or characters) per second. Inside a sequence
     * the time it takes is measured when it is added.
     * @example
     * this.entity.doMove(target, 3).setSpeedBased(); // 3 units per second
     */
    setSpeedBased(speedBased?: boolean): this;
    /** Rounds the value to whole numbers all the way. */
    setSnapping(snapping?: boolean): this;
    /** Plays from the given end to the current value, instead of the other way around. */
    from(options?: FromOptions): this;
    /**
     * Plays from another value than the current one.
     * @example
     * this.entity.doScale(1, 0.5).from(0);
     */
    from(start: Input, options?: FromOptions): this;
    /**
     * Changes the end while it plays, and starts over from there.
     * @param end The new end.
     * @param options `duration` changes how long it takes. `fromCurrent` starts from the value as
     *   it is now, instead of from the old start.
     * @example
     * // Follow the pointer
     * this.follow.changeEndValue(pointer, { fromCurrent: true });
     */
    changeEndValue(end: Input, options?: {
        duration?: number;
        fromCurrent?: boolean;
    }): this;
    /** Changes the start while it plays, and starts over from there. */
    changeStartValue(start: Input, options?: {
        duration?: number;
    }): this;
    /** Changes the start and the end while it plays, and starts over. */
    changeValues(start: Input, end: Input, options?: {
        duration?: number;
    }): this;
    private _read;
    private _resolveEnd;
    /** The current value becomes the end, and the end the start. */
    private _swapEnds;
    /** Works out what follows from the start and the end. */
    private _update;
    private _setSpeed;
    private _changeTo;
}
