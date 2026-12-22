import { Tween, type TweenCallback } from './tween';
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
export declare class Sequence extends Tween {
    private _items;
    /** Where the last item starts, for `join`. */
    private _lastStart;
    private _cycle;
    private _time;
    /** Whether it has not moved since it is at the start, so a callback there is still due. */
    private _fresh;
    /** Counts moves, to notice that a callback moved the sequence itself. */
    private _moves;
    /** Adds a tween at the end. */
    append(tween: Tween): this;
    /** Adds a tween that starts together with the last one that was added. */
    join(tween: Tween): this;
    /** Adds a tween at a time in seconds, over what is there already. */
    insert(time: number, tween: Tween): this;
    /** Adds a tween at the start, and moves everything else back. */
    prepend(tween: Tween): this;
    /** Adds a pause at the end. */
    appendInterval(seconds: number): this;
    /** Adds a pause at the start. */
    prependInterval(seconds: number): this;
    /** Calls a function at the end of what was added so far. */
    appendCallback(callback: TweenCallback<Sequence>): this;
    /** Calls a function when the last tween that was added starts. */
    joinCallback(callback: TweenCallback<Sequence>): this;
    /** Calls a function at the start. */
    prependCallback(callback: TweenCallback<Sequence>): this;
    /**
     * Calls a function at a time in seconds. It is called in each loop, and also when the sequence
     * plays backwards over it.
     */
    insertCallback(time: number, callback: TweenCallback<Sequence>): this;
    /** Stops for good, with all tweens inside. */
    kill(complete?: boolean): void;
    /** Moves within one loop. Loops that play backwards count their time from the end. */
    private _run;
    private _seekInside;
    private _accepts;
    /** How long a tween takes inside the sequence, with its delay and all loops. */
    private _timeOf;
    private _add;
    /** Keeps the items in the order they start in, and otherwise as they were added. */
    private _insert;
    private _shift;
}
