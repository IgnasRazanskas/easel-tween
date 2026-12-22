import type { EventHandle, GraphNode } from 'playcanvas';
import { addTween } from './manager';
import { settings } from './settings';
import { AutoPlay, LinkBehaviour, LoopType, type UpdateType } from './types';

/** Called by a tween, with the tween. */
export type TweenCallback<T extends Tween = Tween> = (tween: T) => void;

type EventName =
  'start' | 'play' | 'pause' | 'update' | 'stepComplete' | 'complete' | 'rewind' | 'kill';

/** @internal No callbacks at all, for moves the user did not ask for. */
export const SILENT = 1;
/** @internal No callbacks that were put in a sequence. */
export const SKIP_INSERTED = 2;

/** @internal Where a tween is within its loops. */
export interface Place {
  /** The loop it is in, from 0. After the last loop, that is still the last one. */
  cycle: number;
  /** Seconds in that loop. Still counts up when the loop plays backwards. */
  time: number;
  /** Whether the loop plays backwards. */
  reversed: boolean;
  complete: boolean;
  /** How many times the change of a whole loop is added. */
  increments: number;
}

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
export abstract class Tween {
  /** Finds the tween with `tween.kill(id)`, `tween.pause(id)` and the like. See {@link setId}. */
  id: string | number | undefined;
  /** What the tween belongs to, such as an entity. Found the same way as an id. */
  target: unknown;
  /** Speed of this tween: 2 is twice as fast. Can be changed while it plays, or animated. */
  timeScale = 1;

  /** @internal */ _parent: Tween | undefined;
  /** @internal */ _updateType = settings.updateType;
  /** @internal */ _independent = settings.independentUpdate;
  /** @internal Seconds of one loop. */ _length: number;
  /** @internal Whether the values to start from are known. */ _ready = false;

  private _loopCount = 1;
  /** @internal */ _loopKind = settings.loopType;
  private _autoKill = settings.autoKill;
  private _delaySeconds = 0;
  private _delayPassed = 0;
  private _at = 0;
  private _loopsDone = 0;
  private _active = true;
  private _playing: boolean;
  private _backwards = false;
  private _done = false;
  private _started = false;
  private _announcedPlay = false;
  private _callbacks: Partial<Record<EventName, (tween: never) => void>> = {};
  private _waits: { test: () => boolean; resolve: () => void }[] = [];
  private _link: { node: GraphNode; behaviour: LinkBehaviour; enabled: boolean } | undefined;
  private _linkHandle: EventHandle | undefined;

  /** @internal */
  protected constructor(length: number, kind: 'Tweeners' | 'Sequences') {
    this._length = Math.max(0, length) || 0;
    this._playing = settings.autoPlay === AutoPlay.All || settings.autoPlay === kind;
    addTween(this);
  }

  // --- State ---

  /** False once the tween is killed. It cannot be used anymore then. */
  get isActive(): boolean {
    return this._active;
  }

  /** Whether it is playing, forwards or backwards. Also true during its delay. */
  get isPlaying(): boolean {
    return this._active && this._playing;
  }

  /** Whether it reached its end. */
  get isComplete(): boolean {
    return this._done;
  }

  /** Whether it plays backwards. */
  get isBackwards(): boolean {
    return this._backwards;
  }

  /** Whether the values to start from were read, which happens after the delay. */
  get isInitialized(): boolean {
    return this._ready;
  }

  /** Seconds of one loop, without the delay. */
  get duration(): number {
    return this._length;
  }

  /** Seconds of all loops together, without the delay. `Infinity` if it repeats forever. */
  get fullDuration(): number {
    return this._length === 0 ? 0 : this._length * this.loops;
  }

  /** Seconds into the current loop. */
  get position(): number {
    return this._place(this._at).time;
  }

  /** Seconds since the start, with all loops but without the delay. Set it to jump there. */
  get fullPosition(): number {
    return this._at;
  }
  set fullPosition(seconds: number) {
    this.goto(seconds, this._playing);
  }

  /** The share of the current loop that has passed, from 0 to 1. */
  get progress(): number {
    return this._length > 0 ? this.position / this._length : Number(this._done);
  }

  /** The share of all loops that has passed, from 0 to 1. Stays 0 if it repeats forever. */
  get fullProgress(): number {
    const { fullDuration } = this;
    return fullDuration > 0 ? this._at / fullDuration : Number(this._done);
  }

  /** How many loops there are. `Infinity` if it repeats forever. */
  get loops(): number {
    // Without a duration there would be no end to them within a frame.
    return this._length === 0 ? 1 : this._loopCount;
  }

  /** How many loops are finished. */
  get completedLoops(): number {
    return this._loopsDone;
  }

  /** Seconds before it starts. */
  get delay(): number {
    return this._delaySeconds;
  }

  /** Seconds of the delay that have passed. */
  get elapsedDelay(): number {
    return this._delayPassed;
  }

  // --- Settings ---

  /** Sets a name or number to find the tween by, such as `tween.kill('intro')`. */
  setId(id: string | number): this {
    this.id = id;
    return this;
  }

  /**
   * Sets what the tween belongs to, to find it by: `tween.kill(this)`. The `do…` methods set the
   * object they are called on.
   */
  setTarget(target: unknown): this {
    this.target = target;
    return this;
  }

  /** Waits a number of seconds before it starts. Loops do not repeat the delay. */
  setDelay(seconds: number): this {
    if (this._canSet('setDelay')) this._delaySeconds = Math.max(0, seconds);
    return this;
  }

  /**
   * Repeats the tween.
   * @param loops How many times it plays in all. -1 or `Infinity` repeats it forever, which is not
   *   possible for tweens inside a sequence.
   * @param type Whether each loop restarts, goes back (`Yoyo`) or goes on (`Incremental`).
   * @example
   * this.entity.doMoveY(2, 1).setLoops(-1, LoopType.Yoyo);
   */
  setLoops(loops: number, type?: LoopType): this {
    if (!this._canSet('setLoops')) return this;
    this._loopCount = loops < 0 ? Infinity : Math.max(1, Math.floor(loops));
    if (type) this._loopKind = type;
    return this;
  }

  /**
   * Whether the tween is killed when it completes, as is usual. Use `false` to keep it for
   * `restart`, `playBackwards` and so on, and `kill` it yourself when you are done.
   */
  setAutoKill(autoKill = true): this {
    this._autoKill = autoKill;
    return this;
  }

  /**
   * Sets when in a frame the tween moves.
   * @param type For example `UpdateType.Late` for a camera, or `UpdateType.Fixed` for physics.
   * @param independent Whether it ignores the `timeScale` of the app, for example for a pause menu.
   */
  setUpdate(type: UpdateType, independent?: boolean): this;
  /** @param independent Whether it ignores the `timeScale` of the app, for example for a pause menu. */
  setUpdate(independent: boolean): this;
  setUpdate(first: UpdateType | boolean, independent = this._independent): this {
    if (typeof first === 'boolean') {
      this._independent = first;
    } else {
      this._updateType = first;
      this._independent = independent;
    }
    return this;
  }

  /** Sets {@link timeScale}, the speed of this tween. */
  setTimeScale(timeScale: number): this {
    this.timeScale = timeScale;
    return this;
  }

  /**
   * Kills the tween when an entity is destroyed, and optionally reacts to it being enabled and
   * disabled. The `do…` methods of entities and components do the first already.
   * @example
   * tween.property(this, 'score', 100, 2).setLink(this.entity);
   */
  setLink(entity: GraphNode, behaviour: LinkBehaviour = LinkBehaviour.KillOnDestroy): this {
    if (!this._active) return this;
    this._linkHandle?.off();
    this._link = { node: entity, behaviour, enabled: entity.enabled };
    this._linkHandle = entity.once('destroy', () => this.kill());
    return this;
  }

  /** Copies the settings of another tween, or those given. Leaves out values, targets and callbacks. */
  setAs(options: TweenOptions | Tween): this {
    const from: TweenOptions =
      options instanceof Tween
        ? {
            id: options.id,
            delay: options._delaySeconds,
            loops: options._loopCount,
            loopType: options._loopKind,
            autoKill: options._autoKill,
            updateType: options._updateType,
            independent: options._independent,
            timeScale: options.timeScale,
          }
        : options;
    if (from.id !== undefined) this.id = from.id;
    if (from.delay !== undefined) this.setDelay(from.delay);
    if (from.loops !== undefined || from.loopType !== undefined) {
      this.setLoops(from.loops ?? this._loopCount, from.loopType);
    }
    this._autoKill = from.autoKill ?? this._autoKill;
    this._updateType = from.updateType ?? this._updateType;
    this._independent = from.independent ?? this._independent;
    this.timeScale = from.timeScale ?? this.timeScale;
    return this;
  }

  // --- Callbacks ---

  /** Called once, when the tween starts for the first time, after its delay. */
  onStart(callback: TweenCallback<this>): this {
    return this._on('start', callback);
  }

  /** Called when it starts to play, after its delay, and each time it goes on after a pause. */
  onPlay(callback: TweenCallback<this>): this {
    return this._on('play', callback);
  }

  /** Called when it is paused. Also when it completes, if it is not killed then. */
  onPause(callback: TweenCallback<this>): this {
    return this._on('pause', callback);
  }

  /** Called each time it moved. */
  onUpdate(callback: TweenCallback<this>): this {
    return this._on('update', callback);
  }

  /** Called at the end of each loop. */
  onStepComplete(callback: TweenCallback<this>): this {
    return this._on('stepComplete', callback);
  }

  /** Called when it reached its end, with all loops. */
  onComplete(callback: TweenCallback<this>): this {
    return this._on('complete', callback);
  }

  /** Called when it is back at its start, by `rewind` or by playing backwards. */
  onRewind(callback: TweenCallback<this>): this {
    return this._on('rewind', callback);
  }

  /** Called when it is killed, also when that is because it completed. */
  onKill(callback: TweenCallback<this>): this {
    return this._on('kill', callback);
  }

  // --- Control ---

  /** Plays, or goes on after a pause, in the direction it had. */
  play(): this {
    if (this._canControl()) this._playing = this._backwards ? this._hasPassed() : !this._done;
    return this;
  }

  /** Plays towards the end. */
  playForward(): this {
    if (this._canControl()) this._backwards = false;
    return this.play();
  }

  /** Plays towards the start. Needs `setAutoKill(false)` to do so after it completed. */
  playBackwards(): this {
    if (this._canControl()) this._backwards = true;
    return this.play();
  }

  /** Stops where it is. */
  pause(): this {
    if (this._canControl()) this._stop();
    return this;
  }

  /** Pauses if it plays, and plays if it is paused. */
  togglePause(): this {
    return this._playing ? this.pause() : this.play();
  }

  /** Turns around while it plays. */
  flip(): this {
    if (this._canControl()) this._backwards = !this._backwards;
    return this;
  }

  /**
   * Plays from the start.
   * @param includeDelay Whether to wait for the delay again.
   * @param newDelay Another delay from now on.
   */
  restart(includeDelay = true, newDelay?: number): this {
    if (!this._canControl()) return this;
    if (newDelay !== undefined) this._delaySeconds = Math.max(0, newDelay);
    this._toStart(includeDelay);
    this._backwards = false;
    this._playing = true;
    this._announcedPlay = false;
    return this;
  }

  /**
   * Goes back to the start at once, and pauses.
   * @param includeDelay Whether playing it waits for the delay again.
   */
  rewind(includeDelay = true): this {
    if (!this._canControl()) return this;
    const moved = this._hasPassed();
    this._toStart(includeDelay);
    this._stop();
    if (moved) this._emit('rewind');
    return this;
  }

  /** Plays back to the start. Skips finished loops, except those that are `Incremental`. */
  smoothRewind(): this {
    if (!this._canControl()) return this;
    if (this._ready && this._loopKind !== LoopType.Incremental) {
      const { time, reversed } = this._place(this._at);
      this._at = reversed ? this._length - time : time;
      this._loopsDone = 0;
      this._done = this.loops === 1 && this._done;
      this._skipLoops(this._at);
      this._moved();
    }
    return this.playBackwards();
  }

  /**
   * Goes to the end at once. Does nothing if the tween repeats forever.
   * @param withCallbacks Whether the callbacks inside a sequence are called on the way.
   */
  complete(withCallbacks = false): this {
    if (!this._canControl() || this.fullDuration === Infinity) return this;
    this._delayPassed = this._delaySeconds;
    this._backwards = false;
    this._seek(Infinity, withCallbacks ? 0 : SKIP_INSERTED);
    return this;
  }

  /**
   * Goes to a time at once. Callbacks inside a sequence are not called.
   * @param seconds Counted with all loops, and without the delay.
   * @param andPlay Whether to play from there. Otherwise it pauses.
   */
  goto(seconds: number, andPlay = false): this {
    if (!this._canControl()) return this;
    this._delayPassed = this._delaySeconds;
    this._seek(Math.max(0, seconds), SKIP_INSERTED);
    if (!this._active) return this;
    if (andPlay) return this.play();
    this._stop();
    return this;
  }

  /**
   * Stops for good and forgets the tween.
   * @param complete Whether to go to the end first.
   */
  kill(complete = false): void {
    if (!this._active) return;
    if (complete) this.complete();
    if (!this._active) return;
    this._active = false;
    this._playing = false;
    this._linkHandle?.off();
    this._linkHandle = undefined;
    this._link = undefined;
    this._emit('kill');
    this._callbacks = {};
    this._settleWaits();
  }

  /** Reads the values to start from now instead of after the delay. */
  forceInit(): this {
    if (this._active) this._prepare();
    return this;
  }

  // --- Waiting ---

  /**
   * For `await`: done when the tween completes, or is killed.
   * @example
   * await this.entity.doMoveX(5, 1).waitForCompletion();
   */
  waitForCompletion(): Promise<void> {
    return this._waitUntil(() => this._done);
  }

  /** For `await`: done when the tween is killed. */
  waitForKill(): Promise<void> {
    return this._waitUntil(() => false);
  }

  /** For `await`: done when the tween starts for the first time, or is killed. */
  waitForStart(): Promise<void> {
    return this._waitUntil(() => this._started);
  }

  /** For `await`: done when the tween is back at its start, or is killed. */
  waitForRewind(): Promise<void> {
    return this._waitUntil(() => !this._hasPassed());
  }

  /** For `await`: done when a number of loops are finished, or the tween is killed. */
  waitForElapsedLoops(loops: number): Promise<void> {
    return this._waitUntil(() => this._loopsDone >= loops);
  }

  /** For `await`: done when the tween reached a time, counted with all loops, or is killed. */
  waitForPosition(seconds: number): Promise<void> {
    return this._waitUntil(() => this._at >= seconds);
  }

  // --- Internals ---

  /** @internal Reads the values to start from. */
  abstract _initialize(): void;
  /** @internal Moves to a place. */
  abstract _apply(place: Place, flags: number): void;

  /** @internal Works out how long it takes, for a sequence that needs to know beforehand. */
  _measure(): void {}
  /** @internal It is now in the first loop, with the same values. */
  _skipLoops(_time: number): void {}

  /** @internal Lets time pass, from the manager. */
  _tick(seconds: number): void {
    let step = seconds * this.timeScale;
    if (!this._playing || !(step > 0)) return;
    if (this._backwards) {
      this._seek(this._at - step, 0);
      if (!this._active || this._at > 0 || !this._backwards) return;
      this._stop();
      this._emit('rewind');
      this._settleWaits();
      return;
    }
    if (this._delayPassed < this._delaySeconds) {
      this._delayPassed += step;
      step = this._delayPassed - this._delaySeconds;
      if (step < 0) return;
      this._delayPassed = this._delaySeconds;
    }
    this._seek(this._at + step, 0);
  }

  /** @internal Goes to a time over all loops. Below 0 also undoes a tween without a duration. */
  _seek(to: number, flags: number, parentIncrements = 0): void {
    if (!this._active || !this._prepare()) return;
    const silent = (flags & SILENT) !== 0;
    if (!silent) {
      if (!this._started) {
        this._started = true;
        this._emit('start');
      }
      if (!this._announcedPlay && this._playing && !this._parent) {
        this._announcedPlay = true;
        this._emit('play');
      }
      if (!this._active) return;
    }
    const wasDone = this._done;
    const loopsBefore = this._loopsDone;
    const { fullDuration } = this;
    this._at = Math.min(Math.max(to, 0), fullDuration);
    this._done = to >= fullDuration;
    const place = this._place(this._at);
    this._loopsDone = this._done ? this.loops : place.cycle;
    if (this._loopKind === LoopType.Incremental) {
      place.increments = place.cycle + parentIncrements * this.loops;
    } else {
      place.increments = parentIncrements;
    }
    this._guard(() => this._apply(place, flags), true);
    this._moved();
    if (silent || !this._active) return;

    this._emit('update');
    const finished = this._loopsDone - loopsBefore;
    for (let i = 0; i < finished && this._active; i++) this._emit('stepComplete');
    if (!this._active || !this._done || wasDone) return;
    if (!this._parent) this._playing = false;
    this._emit('complete');
    // The callback can have restarted it.
    if (this._parent || !this._active || !this._done) return;
    if (this._autoKill) this.kill();
    else this._emit('pause');
  }

  /** @internal Reacts to the entity it is linked to. */
  _followLink(): void {
    const link = this._link;
    if (!link || link.node.enabled === link.enabled) return;
    link.enabled = link.node.enabled;
    if (link.enabled) {
      if (
        link.behaviour === LinkBehaviour.PauseOnDisablePlayOnEnable ||
        link.behaviour === LinkBehaviour.PlayOnEnable
      ) {
        this.play();
      } else if (
        link.behaviour === LinkBehaviour.PauseOnDisableRestartOnEnable ||
        link.behaviour === LinkBehaviour.RestartOnEnable
      ) {
        this.restart();
      }
    } else if (link.behaviour === LinkBehaviour.KillOnDisable) this.kill();
    else if (link.behaviour === LinkBehaviour.CompleteOnDisable) this.complete();
    else if (link.behaviour === LinkBehaviour.RewindOnDisable) this.rewind();
    else if (link.behaviour.startsWith('Pause')) this.pause();
  }

  /** @internal Whether a setting can still be changed. */
  _canSet(method: string): boolean {
    if (!this._active) return false;
    if (!this._ready && !this._parent) return true;
    console.warn(`tween: ${method} has no effect once a tween has started or is in a sequence.`);
    return false;
  }

  /** @internal Runs code of the game. In safe mode, an error does not stop other tweens. */
  _guard(run: () => void, killOnError = false): void {
    if (!settings.safeMode) return run();
    try {
      run();
    } catch (error) {
      console.error('tween: an error was thrown in a tween.', this.target ?? this.id ?? '', error);
      if (killOnError) this.kill();
    }
  }

  /** @internal Back to the start, without callbacks and without pausing. */
  _toStart(includeDelay: boolean): void {
    if (this._ready) this._seek(-1, SILENT);
    this._delayPassed = includeDelay ? 0 : this._delaySeconds;
  }

  /** Whether the tween is under the control of the game, and not of a sequence. */
  private _canControl(): boolean {
    return this._active && !this._parent;
  }

  private _hasPassed(): boolean {
    return this._at > 0 || this._done;
  }

  private _stop(): void {
    if (!this._playing) return;
    this._playing = false;
    this._announcedPlay = false;
    this._emit('pause');
  }

  /** Reads the values to start from, the first time. False if that failed. */
  private _prepare(): boolean {
    if (!this._ready) {
      this._ready = true;
      this._guard(() => this._initialize(), true);
    }
    return this._active;
  }

  private _place(at: number): Place {
    const { _length: length, loops } = this;
    // Adding up frames is not exact, so nearly a whole loop counts as one.
    const passed = length > 0 ? Math.floor(at / length + 1e-9) : 0;
    const cycle = this._done ? loops - 1 : Math.min(passed, loops - 1);
    return {
      cycle,
      time: this._done ? length : Math.max(0, at - cycle * length),
      reversed: this._loopKind === LoopType.Yoyo && cycle % 2 === 1,
      complete: this._done,
      increments: 0,
    };
  }

  private _on(event: EventName, callback: TweenCallback<this>): this {
    if (this._active) this._callbacks[event] = callback;
    return this;
  }

  private _emit(event: EventName): void {
    const callback = this._callbacks[event];
    if (callback) this._guard(() => callback(this as never));
  }

  private _waitUntil(test: () => boolean): Promise<void> {
    return new Promise((resolve) => {
      if (!this._active || test()) resolve();
      else this._waits.push({ test, resolve });
    });
  }

  /** Called whenever the position changed. */
  private _moved(): void {
    if (this._waits.length > 0) this._settleWaits();
  }

  private _settleWaits(): void {
    const waits = this._waits;
    this._waits = waits.filter(({ test }) => this._active && !test());
    for (const wait of waits) if (!this._waits.includes(wait)) wait.resolve();
  }
}
