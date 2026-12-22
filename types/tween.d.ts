import type { GraphNode } from 'playcanvas';
import { LinkBehaviour, LoopType, type UpdateType } from './types';
/** Called by a tween, with the tween. */
export type TweenCallback<T extends Tween = Tween> = (tween: T) => void;
/** What {@link Tween.setAs} copies. */
export interface TweenOptions {
    id?: string | number;
    delay?: number;
    loops?: number;
    loopType?: LoopType;
    autoKill?: boolean;
    updateType?: UpdateType;
    independent?: boolean;
    timeScale?: number;
}
/** What everything that plays has in common: a {@link Tweener}, a {@link Motion} or a {@link Sequence}. */
export declare abstract class Tween {
    /** Finds the tween with `tween.kill(id)`, `tween.pause(id)` and the like. See {@link setId}. */
    id: string | number | undefined;
    /** What the tween belongs to, such as an entity. Found the same way as an id. */
    target: unknown;
    /** Speed of this tween: 2 is twice as fast. Can be changed while it plays, or animated. */
    timeScale: number;
    private _loopCount;
    private _autoKill;
    private _delaySeconds;
    private _delayPassed;
    private _at;
    private _loopsDone;
    private _active;
    private _playing;
    private _backwards;
    private _done;
    private _started;
    private _announcedPlay;
    private _callbacks;
    private _waits;
    private _link;
    private _linkHandle;
    /** False once the tween is killed. It cannot be used anymore then. */
    get isActive(): boolean;
    /** Whether it is playing, forwards or backwards. Also true during its delay. */
    get isPlaying(): boolean;
    /** Whether it reached its end. */
    get isComplete(): boolean;
    /** Whether it plays backwards. */
    get isBackwards(): boolean;
    /** Whether the values to start from were read, which happens after the delay. */
    get isInitialized(): boolean;
    /** Seconds of one loop, without the delay. */
    get duration(): number;
    /** Seconds of all loops together, without the delay. `Infinity` if it repeats forever. */
    get fullDuration(): number;
    /** Seconds into the current loop. */
    get position(): number;
    /** Seconds since the start, with all loops but without the delay. Set it to jump there. */
    get fullPosition(): number;
    set fullPosition(seconds: number);
    /** The share of the current loop that has passed, from 0 to 1. */
    get progress(): number;
    /** The share of all loops that has passed, from 0 to 1. Stays 0 if it repeats forever. */
    get fullProgress(): number;
    /** How many loops there are. `Infinity` if it repeats forever. */
    get loops(): number;
    /** How many loops are finished. */
    get completedLoops(): number;
    /** Seconds before it starts. */
    get delay(): number;
    /** Seconds of the delay that have passed. */
    get elapsedDelay(): number;
    /** Sets a name or number to find the tween by, such as `tween.kill('intro')`. */
    setId(id: string | number): this;
    /**
     * Sets what the tween belongs to, to find it by: `tween.kill(this)`. The `do…` methods set the
     * object they are called on.
     */
    setTarget(target: unknown): this;
    /** Waits a number of seconds before it starts. Loops do not repeat the delay. */
    setDelay(seconds: number): this;
    /**
     * Repeats the tween.
     * @param loops How many times it plays in all. -1 or `Infinity` repeats it forever, which is not
     *   possible for tweens inside a sequence.
     * @param type Whether each loop restarts, goes back (`Yoyo`) or goes on (`Incremental`).
     * @example
     * this.entity.doMoveY(2, 1).setLoops(-1, LoopType.Yoyo);
     */
    setLoops(loops: number, type?: LoopType): this;
    /**
     * Whether the tween is killed when it completes, as is usual. Use `false` to keep it for
     * `restart`, `playBackwards` and so on, and `kill` it yourself when you are done.
     */
    setAutoKill(autoKill?: boolean): this;
    /**
     * Sets when in a frame the tween moves.
     * @param type For example `UpdateType.Late` for a camera, or `UpdateType.Fixed` for physics.
     * @param independent Whether it ignores the `timeScale` of the app, for example for a pause menu.
     */
    setUpdate(type: UpdateType, independent?: boolean): this;
    /** @param independent Whether it ignores the `timeScale` of the app, for example for a pause menu. */
    setUpdate(independent: boolean): this;
    /** Sets {@link timeScale}, the speed of this tween. */
    setTimeScale(timeScale: number): this;
    /**
     * Kills the tween when an entity is destroyed, and optionally reacts to it being enabled and
     * disabled. The `do…` methods of entities and components do the first already.
     * @example
     * tween.property(this, 'score', 100, 2).setLink(this.entity);
     */
    setLink(entity: GraphNode, behaviour?: LinkBehaviour): this;
    /** Copies the settings of another tween, or those given. Leaves out values, targets and callbacks. */
    setAs(options: TweenOptions | Tween): this;
    /** Called once, when the tween starts for the first time, after its delay. */
    onStart(callback: TweenCallback<this>): this;
    /** Called when it starts to play, after its delay, and each time it goes on after a pause. */
    onPlay(callback: TweenCallback<this>): this;
    /** Called when it is paused. Also when it completes, if it is not killed then. */
    onPause(callback: TweenCallback<this>): this;
    /** Called each time it moved. */
    onUpdate(callback: TweenCallback<this>): this;
    /** Called at the end of each loop. */
    onStepComplete(callback: TweenCallback<this>): this;
    /** Called when it reached its end, with all loops. */
    onComplete(callback: TweenCallback<this>): this;
    /** Called when it is back at its start, by `rewind` or by playing backwards. */
    onRewind(callback: TweenCallback<this>): this;
    /** Called when it is killed, also when that is because it completed. */
    onKill(callback: TweenCallback<this>): this;
    /** Plays, or goes on after a pause, in the direction it had. */
    play(): this;
    /** Plays towards the end. */
    playForward(): this;
    /** Plays towards the start. Needs `setAutoKill(false)` to do so after it completed. */
    playBackwards(): this;
    /** Stops where it is. */
    pause(): this;
    /** Pauses if it plays, and plays if it is paused. */
    togglePause(): this;
    /** Turns around while it plays. */
    flip(): this;
    /**
     * Plays from the start.
     * @param includeDelay Whether to wait for the delay again.
     * @param newDelay Another delay from now on.
     */
    restart(includeDelay?: boolean, newDelay?: number): this;
    /**
     * Goes back to the start at once, and pauses.
     * @param includeDelay Whether playing it waits for the delay again.
     */
    rewind(includeDelay?: boolean): this;
    /** Plays back to the start. Skips finished loops, except those that are `Incremental`. */
    smoothRewind(): this;
    /**
     * Goes to the end at once. Does nothing if the tween repeats forever.
     * @param withCallbacks Whether the callbacks inside a sequence are called on the way.
     */
    complete(withCallbacks?: boolean): this;
    /**
     * Goes to a time at once. Callbacks inside a sequence are not called.
     * @param seconds Counted with all loops, and without the delay.
     * @param andPlay Whether to play from there. Otherwise it pauses.
     */
    goto(seconds: number, andPlay?: boolean): this;
    /**
     * Stops for good and forgets the tween.
     * @param complete Whether to go to the end first.
     */
    kill(complete?: boolean): void;
    /** Reads the values to start from now instead of after the delay. */
    forceInit(): this;
    /**
     * For `await`: done when the tween completes, or is killed.
     * @example
     * await this.entity.doMoveX(5, 1).waitForCompletion();
     */
    waitForCompletion(): Promise<void>;
    /** For `await`: done when the tween is killed. */
    waitForKill(): Promise<void>;
    /** For `await`: done when the tween starts for the first time, or is killed. */
    waitForStart(): Promise<void>;
    /** For `await`: done when the tween is back at its start, or is killed. */
    waitForRewind(): Promise<void>;
    /** For `await`: done when a number of loops are finished, or the tween is killed. */
    waitForElapsedLoops(loops: number): Promise<void>;
    /** For `await`: done when the tween reached a time, counted with all loops, or is killed. */
    waitForPosition(seconds: number): Promise<void>;
    /** Whether the tween is under the control of the game, and not of a sequence. */
    private _canControl;
    private _hasPassed;
    private _stop;
    /** Reads the values to start from, the first time. False if that failed. */
    private _prepare;
    private _place;
    private _on;
    private _emit;
    private _waitUntil;
    /** Called whenever the position changed. */
    private _moved;
    private _settleWaits;
}
