import { AnimComponent, AnimComponentLayer, AppBase, CameraComponent, Color, Component, ElementComponent, GraphNode, LayoutGroupComponent, LightComponent, Mat4, Material, MeshInstance, Quat, ScrollViewComponent, ScrollbarComponent, SoundComponent, SoundInstance, SoundSlot, SpriteComponent, StandardMaterial, Vec2, Vec3, Vec4 } from "playcanvas";
// src/types.ts
/** How a tween with more than one loop repeats. The values are their names. */
const LoopType = {
	/** Each loop starts again from the start. */
	Restart: "Restart",
	/** Every second loop plays backwards. */
	Yoyo: "Yoyo",
	/** Each loop continues from where the last one ended: `A` to `B`, then `B` to `B + (B - A)`… */
	Incremental: "Incremental"
};
/** When in a frame a tween moves. The values are their names. */
const UpdateType = {
	/** After the `update` of all scripts, and before physics. */
	Normal: "Normal",
	/** After the `postUpdate` of all scripts, for example for a camera that follows something. */
	Late: "Late",
	/** On each `physics:step` of Easel's physics (60 per second). Use it for kinematic bodies. */
	Fixed: "Fixed",
	/** Only when you call `tween.manualUpdate`. */
	Manual: "Manual"
};
/** How a rotation gets to its end. The values are their names. */
const RotateMode = {
	/** The shortest way, never more than 180 degrees. */
	Fast: "Fast",
	/** Turns by the numbers as they are, so 720 makes two turns. */
	FastBeyond360: "FastBeyond360",
	/** Adds the angles to the current rotation, around the axes of the world. */
	WorldAxisAdd: "WorldAxisAdd",
	/** Adds the angles to the current rotation, around the object's own axes. */
	LocalAxisAdd: "LocalAxisAdd"
};
/** The shape of the way through the points of a path. The values are their names. */
const PathType = {
	/** Straight lines between the points. */
	Linear: "Linear",
	/** A smooth curve that goes through all points. */
	CatmullRom: "CatmullRom",
	/**
	* Bézier curves. The points come in groups of three: the point to go to, the control point of
	* the point before it, and the control point of the point itself.
	*/
	CubicBezier: "CubicBezier"
};
/** Which direction shakes take. The values are their names. */
const ShakeRandomness = {
	/** Any direction. */
	Full: "Full",
	/** More even, for a softer shake. */
	Harmonic: "Harmonic"
};
/** What the part of a text that is not typed yet looks like. The values are their names. */
const ScrambleMode = {
	/** It is not there. */
	None: "None",
	/** Random letters and digits. */
	All: "All",
	/** Random capital letters. */
	Uppercase: "Uppercase",
	/** Random small letters. */
	Lowercase: "Lowercase",
	/** Random digits. */
	Numerals: "Numerals"
};
/** What a tween does when the entity it is linked to changes. The values are their names. */
const LinkBehaviour = {
	/** Nothing but being killed when the entity is destroyed, as with all of these. */
	KillOnDestroy: "KillOnDestroy",
	/** Killed when the entity is disabled. */
	KillOnDisable: "KillOnDisable",
	/** Completed when the entity is disabled. */
	CompleteOnDisable: "CompleteOnDisable",
	/** Rewound and paused when the entity is disabled. */
	RewindOnDisable: "RewindOnDisable",
	/** Paused when the entity is disabled. */
	PauseOnDisable: "PauseOnDisable",
	/** Paused while the entity is disabled. */
	PauseOnDisablePlayOnEnable: "PauseOnDisablePlayOnEnable",
	/** Paused when the entity is disabled, and played from the start when it is enabled. */
	PauseOnDisableRestartOnEnable: "PauseOnDisableRestartOnEnable",
	/** Played when the entity is enabled. */
	PlayOnEnable: "PlayOnEnable",
	/** Played from the start when the entity is enabled. */
	RestartOnEnable: "RestartOnEnable"
};
/** Which new tweens play by themselves. The values are their names. */
const AutoPlay = {
	All: "All",
	None: "None",
	Tweeners: "Tweeners",
	Sequences: "Sequences"
};
// src/ease.ts
/**
* How a tween accelerates and slows down. `In` starts slowly, `Out` ends slowly, and `InOut` does
* both. See https://easings.net for what they look like.
*
* The values are their names, so `setEase('OutBounce')` works too.
*/
const Ease = {
	/** The same speed from start to end. */
	Linear: "Linear",
	/** Starts slowly, along a sine wave. The gentlest curve. */
	InSine: "InSine",
	/** Ends slowly, along a sine wave. */
	OutSine: "OutSine",
	/** Starts and ends slowly, along a sine wave. */
	InOutSine: "InOutSine",
	/** Starts slowly (power of 2). */
	InQuad: "InQuad",
	/** Ends slowly (power of 2). The default. */
	OutQuad: "OutQuad",
	/** Starts and ends slowly (power of 2). */
	InOutQuad: "InOutQuad",
	/** Starts slowly (power of 3). */
	InCubic: "InCubic",
	/** Ends slowly (power of 3). */
	OutCubic: "OutCubic",
	/** Starts and ends slowly (power of 3). */
	InOutCubic: "InOutCubic",
	/** Starts slowly (power of 4). */
	InQuart: "InQuart",
	/** Ends slowly (power of 4). */
	OutQuart: "OutQuart",
	/** Starts and ends slowly (power of 4). */
	InOutQuart: "InOutQuart",
	/** Starts slowly (power of 5). */
	InQuint: "InQuint",
	/** Ends slowly (power of 5). */
	OutQuint: "OutQuint",
	/** Starts and ends slowly (power of 5). */
	InOutQuint: "InOutQuint",
	/** Almost still at first, then very fast. */
	InExpo: "InExpo",
	/** Very fast at first, then almost still. */
	OutExpo: "OutExpo",
	/** Almost still at both ends, very fast halfway. */
	InOutExpo: "InOutExpo",
	/** Starts slowly, along a quarter circle. */
	InCirc: "InCirc",
	/** Ends slowly, along a quarter circle. */
	OutCirc: "OutCirc",
	/** Starts and ends slowly, along quarter circles. */
	InOutCirc: "InOutCirc",
	/** Swings around the start like a spring before it goes. Uses amplitude and period. */
	InElastic: "InElastic",
	/** Swings around the end like a spring. Uses amplitude and period. */
	OutElastic: "OutElastic",
	/** Swings around both ends. Uses amplitude and period. */
	InOutElastic: "InOutElastic",
	/** Moves back a little before it goes. Uses overshoot. */
	InBack: "InBack",
	/** Goes a little too far, then back to the end. Uses overshoot. */
	OutBack: "OutBack",
	/** Goes too far at both ends. Uses overshoot. */
	InOutBack: "InOutBack",
	/** Bounces off the start with growing jumps. */
	InBounce: "InBounce",
	/** Bounces on the end like a dropped ball. */
	OutBounce: "OutBounce",
	/** Bounces at both ends. */
	InOutBounce: "InOutBounce",
	/**
	* Goes back and forth between the start and the end. The overshoot is how many times: an even
	* number finishes at the start, an odd one at the end. The period, from -1 to 1, is how much the
	* flashes weaken towards the end (above 0) or begin weak (below 0).
	*/
	Flash: "Flash",
	/** {@link Ease.Flash} that gets faster. */
	InFlash: "InFlash",
	/** {@link Ease.Flash} that gets slower. */
	OutFlash: "OutFlash",
	/** {@link Ease.Flash} that is fastest halfway. */
	InOutFlash: "InOutFlash"
};
const { PI, asin, cos, max, min, sin, sqrt } = Math;
const power = (exponent) => (t) => t ** exponent;
/** How each family starts. The other variants are the same curve, turned around. */
const families = {
	Sine: (t) => 1 - cos(t * PI / 2),
	Quad: power(2),
	Cubic: power(3),
	Quart: power(4),
	Quint: power(5),
	Expo: (t) => t === 0 ? 0 : 2 ** (10 * t - 10),
	Circ: (t) => 1 - sqrt(max(0, 1 - t * t)),
	Back: (t, overshoot) => t * t * ((overshoot + 1) * t - overshoot),
	Elastic: elastic,
	Bounce: (t) => 1 - bounce(1 - t)
};
function elastic(t, amplitude, period) {
	if (t === 0 || t === 1) return t;
	const length = period || .3;
	const height = max(amplitude, 1);
	const shift = length / (2 * PI) * asin(1 / height);
	return -(height * 2 ** (10 * (t - 1)) * sin((t - 1 - shift) * 2 * PI / length));
}
function bounce(t) {
	const n = 7.5625;
	if (t < 1 / 2.75) return n * t * t;
	if (t < 2 / 2.75) return n * (t - 1.5 / 2.75) ** 2 + .75;
	if (t < 2.5 / 2.75) return n * (t - 2.25 / 2.75) ** 2 + .9375;
	return n * (t - 2.625 / 2.75) ** 2 + .984375;
}
function flash(t, overshoot, period) {
	const count = max(1, Math.round(overshoot));
	const step = min(Math.floor(t * count), count - 1);
	const part = t * count - step;
	const wave = step % 2 === 0 ? part : 1 - part;
	const rest = count % 2 === 1 ? t : 0;
	const strength = period >= 0 ? 1 - period * t : 1 + period * (1 - t);
	return rest + (wave - rest) * strength;
}
function variants(shape) {
	return {
		In: shape,
		Out: (t, o, p) => 1 - shape(1 - t, o, p),
		InOut: (t, o, p) => t < .5 ? shape(t * 2, o, p) / 2 : 1 - shape((1 - t) * 2, o, p) / 2
	};
}
const shapes = /* @__PURE__ */ new Map([["Linear", (t) => t], ["Flash", flash]]);
for (const [name, shape] of Object.entries(families)) for (const [kind, variant] of Object.entries(variants(shape))) shapes.set(kind + name, variant);
for (const [kind, variant] of Object.entries(variants(power(2)))) shapes.set(`${kind}Flash`, (t, o, p) => flash(variant(t, 0, 0), o, p));
function isFlash(ease) {
	return typeof ease === "string" && ease.endsWith("Flash");
}
/** Turns what the user gave into a function of time and the two parameters. */
function resolveEase(ease) {
	if (typeof ease === "function") return ease;
	if (typeof ease === "object") return (t) => ease.value(t);
	const shape = shapes.get(ease);
	if (!shape) throw new Error(`Unknown ease "${String(ease)}"`);
	return shape;
}
/**
* An ease that moves in visible steps, like stop motion.
* @param count How many steps the tween has.
* @param ease The curve the steps are on.
* @example
* this.entity.doMoveX(5, 2).setEase(steps(8, Ease.InOutQuad));
*/
function steps(count, ease = Ease.OutQuad) {
	const shape = resolveEase(ease);
	const last = max(1, Math.round(count));
	return (t) => shape(t >= 1 ? 1 : Math.floor(t * last) / last, 1.70158, 0);
}
// src/settings.ts
const settings = {
	timeScale: 1,
	unscaledTimeScale: 1,
	safeMode: true,
	autoPlay: AutoPlay.All,
	autoKill: true,
	ease: Ease.OutQuad,
	overshoot: 1.70158,
	period: 0,
	loopType: LoopType.Restart,
	updateType: UpdateType.Normal,
	independentUpdate: false
};
// src/manager.ts
/** All tweens that are not in a sequence, oldest first. Killed ones are taken out on an update. */
let tweens = [];
let updating = 0;
let app;
let handles = [];
/** Seconds since the last frame, whatever the time scale of the app. */
let realTime = 0;
function addTween(tween) {
	attach();
	tweens.push(tween);
}
/** A sequence updates the tweens inside of it. */
function releaseTween(tween) {
	tweens = tweens.filter((other) => other !== tween);
}
function activeTweens() {
	return tweens.filter((tween) => tween.isActive);
}
function updateTweens(type, time, unscaledTime) {
	const list = tweens;
	const count = list.length;
	updating++;
	try {
		for (let i = 0; i < count; i++) {
			const tween = list[i];
			if (!tween.isActive || tween._parent) continue;
			if (tween._updateType !== type) continue;
			tween._followLink();
			const step = tween._independent ? unscaledTime * settings.unscaledTimeScale : time;
			tween._tick(step * settings.timeScale);
		}
	} finally {
		updating--;
	}
	if (updating === 0 && tweens.some((tween) => !tween.isActive)) tweens = activeTweens();
}
/** Follows the running app. Called for each new tween, since there is no app before the game starts. */
function attach() {
	const current = AppBase.getApplication();
	if (!current || current === app) return;
	detach();
	app = current;
	handles = [
		current.on("frameupdate", (milliseconds) => {
			realTime = Math.min(Math.max(milliseconds / 1e3, 0), current.maxDeltaTime);
		}),
		current.systems.on("update", (dt) => updateTweens(UpdateType.Normal, dt, realTime)),
		current.systems.on("postUpdate", (dt) => updateTweens(UpdateType.Late, dt, realTime)),
		current.on("physics:step", (dt) => updateTweens(UpdateType.Fixed, dt, dt)),
		current.once("destroy", () => {
			for (const tween of activeTweens()) tween.kill();
			detach();
		})
	];
}
function detach() {
	for (const handle of handles) handle.off();
	handles = [];
	app = void 0;
	realTime = 0;
}
/** What everything that plays has in common: a {@link Tweener}, a {@link Motion} or a {@link Sequence}. */
var Tween = class Tween {
	/** Finds the tween with `tween.kill(id)`, `tween.pause(id)` and the like. See {@link setId}. */
	id;
	/** What the tween belongs to, such as an entity. Found the same way as an id. */
	target;
	/** Speed of this tween: 2 is twice as fast. Can be changed while it plays, or animated. */
	timeScale = 1;
	/** @internal */ _parent;
	/** @internal */ _updateType = settings.updateType;
	/** @internal */ _independent = settings.independentUpdate;
	/** @internal Seconds of one loop. */ _length;
	/** @internal Whether the values to start from are known. */ _ready = false;
	_loopCount = 1;
	/** @internal */ _loopKind = settings.loopType;
	_autoKill = settings.autoKill;
	_delaySeconds = 0;
	_delayPassed = 0;
	_at = 0;
	_loopsDone = 0;
	_active = true;
	_playing;
	_backwards = false;
	_done = false;
	_started = false;
	_announcedPlay = false;
	_callbacks = {};
	_waits = [];
	_link;
	_linkHandle;
	/** @internal */
	constructor(length, kind) {
		this._length = Math.max(0, length) || 0;
		this._playing = settings.autoPlay === AutoPlay.All || settings.autoPlay === kind;
		addTween(this);
	}
	/** False once the tween is killed. It cannot be used anymore then. */
	get isActive() {
		return this._active;
	}
	/** Whether it is playing, forwards or backwards. Also true during its delay. */
	get isPlaying() {
		return this._active && this._playing;
	}
	/** Whether it reached its end. */
	get isComplete() {
		return this._done;
	}
	/** Whether it plays backwards. */
	get isBackwards() {
		return this._backwards;
	}
	/** Whether the values to start from were read, which happens after the delay. */
	get isInitialized() {
		return this._ready;
	}
	/** Seconds of one loop, without the delay. */
	get duration() {
		return this._length;
	}
	/** Seconds of all loops together, without the delay. `Infinity` if it repeats forever. */
	get fullDuration() {
		return this._length === 0 ? 0 : this._length * this.loops;
	}
	/** Seconds into the current loop. */
	get position() {
		return this._place(this._at).time;
	}
	/** Seconds since the start, with all loops but without the delay. Set it to jump there. */
	get fullPosition() {
		return this._at;
	}
	set fullPosition(seconds) {
		this.goto(seconds, this._playing);
	}
	/** The share of the current loop that has passed, from 0 to 1. */
	get progress() {
		return this._length > 0 ? this.position / this._length : Number(this._done);
	}
	/** The share of all loops that has passed, from 0 to 1. Stays 0 if it repeats forever. */
	get fullProgress() {
		const { fullDuration } = this;
		return fullDuration > 0 ? this._at / fullDuration : Number(this._done);
	}
	/** How many loops there are. `Infinity` if it repeats forever. */
	get loops() {
		return this._length === 0 ? 1 : this._loopCount;
	}
	/** How many loops are finished. */
	get completedLoops() {
		return this._loopsDone;
	}
	/** Seconds before it starts. */
	get delay() {
		return this._delaySeconds;
	}
	/** Seconds of the delay that have passed. */
	get elapsedDelay() {
		return this._delayPassed;
	}
	/** Sets a name or number to find the tween by, such as `tween.kill('intro')`. */
	setId(id) {
		this.id = id;
		return this;
	}
	/**
	* Sets what the tween belongs to, to find it by: `tween.kill(this)`. The `do…` methods set the
	* object they are called on.
	*/
	setTarget(target) {
		this.target = target;
		return this;
	}
	/** Waits a number of seconds before it starts. Loops do not repeat the delay. */
	setDelay(seconds) {
		if (this._canSet("setDelay")) this._delaySeconds = Math.max(0, seconds);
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
	setLoops(loops, type) {
		if (!this._canSet("setLoops")) return this;
		this._loopCount = loops < 0 ? 1e400 : Math.max(1, Math.floor(loops));
		if (type) this._loopKind = type;
		return this;
	}
	/**
	* Whether the tween is killed when it completes, as is usual. Use `false` to keep it for
	* `restart`, `playBackwards` and so on, and `kill` it yourself when you are done.
	*/
	setAutoKill(autoKill = true) {
		this._autoKill = autoKill;
		return this;
	}
	setUpdate(first, independent = this._independent) {
		if (typeof first === "boolean") this._independent = first;
		else {
			this._updateType = first;
			this._independent = independent;
		}
		return this;
	}
	/** Sets {@link timeScale}, the speed of this tween. */
	setTimeScale(timeScale) {
		this.timeScale = timeScale;
		return this;
	}
	/**
	* Kills the tween when an entity is destroyed, and optionally reacts to it being enabled and
	* disabled. The `do…` methods of entities and components do the first already.
	* @example
	* tween.property(this, 'score', 100, 2).setLink(this.entity);
	*/
	setLink(entity, behaviour = LinkBehaviour.KillOnDestroy) {
		if (!this._active) return this;
		this._linkHandle?.off();
		this._link = {
			node: entity,
			behaviour,
			enabled: entity.enabled
		};
		this._linkHandle = entity.once("destroy", () => this.kill());
		return this;
	}
	/** Copies the settings of another tween, or those given. Leaves out values, targets and callbacks. */
	setAs(options) {
		const from = options instanceof Tween ? {
			id: options.id,
			delay: options._delaySeconds,
			loops: options._loopCount,
			loopType: options._loopKind,
			autoKill: options._autoKill,
			updateType: options._updateType,
			independent: options._independent,
			timeScale: options.timeScale
		} : options;
		if (from.id !== void 0) this.id = from.id;
		if (from.delay !== void 0) this.setDelay(from.delay);
		if (from.loops !== void 0 || from.loopType !== void 0) this.setLoops(from.loops ?? this._loopCount, from.loopType);
		this._autoKill = from.autoKill ?? this._autoKill;
		this._updateType = from.updateType ?? this._updateType;
		this._independent = from.independent ?? this._independent;
		this.timeScale = from.timeScale ?? this.timeScale;
		return this;
	}
	/** Called once, when the tween starts for the first time, after its delay. */
	onStart(callback) {
		return this._on("start", callback);
	}
	/** Called when it starts to play, after its delay, and each time it goes on after a pause. */
	onPlay(callback) {
		return this._on("play", callback);
	}
	/** Called when it is paused. Also when it completes, if it is not killed then. */
	onPause(callback) {
		return this._on("pause", callback);
	}
	/** Called each time it moved. */
	onUpdate(callback) {
		return this._on("update", callback);
	}
	/** Called at the end of each loop. */
	onStepComplete(callback) {
		return this._on("stepComplete", callback);
	}
	/** Called when it reached its end, with all loops. */
	onComplete(callback) {
		return this._on("complete", callback);
	}
	/** Called when it is back at its start, by `rewind` or by playing backwards. */
	onRewind(callback) {
		return this._on("rewind", callback);
	}
	/** Called when it is killed, also when that is because it completed. */
	onKill(callback) {
		return this._on("kill", callback);
	}
	/** Plays, or goes on after a pause, in the direction it had. */
	play() {
		if (this._canControl()) this._playing = this._backwards ? this._hasPassed() : !this._done;
		return this;
	}
	/** Plays towards the end. */
	playForward() {
		if (this._canControl()) this._backwards = false;
		return this.play();
	}
	/** Plays towards the start. Needs `setAutoKill(false)` to do so after it completed. */
	playBackwards() {
		if (this._canControl()) this._backwards = true;
		return this.play();
	}
	/** Stops where it is. */
	pause() {
		if (this._canControl()) this._stop();
		return this;
	}
	/** Pauses if it plays, and plays if it is paused. */
	togglePause() {
		return this._playing ? this.pause() : this.play();
	}
	/** Turns around while it plays. */
	flip() {
		if (this._canControl()) this._backwards = !this._backwards;
		return this;
	}
	/**
	* Plays from the start.
	* @param includeDelay Whether to wait for the delay again.
	* @param newDelay Another delay from now on.
	*/
	restart(includeDelay = true, newDelay) {
		if (!this._canControl()) return this;
		if (newDelay !== void 0) this._delaySeconds = Math.max(0, newDelay);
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
	rewind(includeDelay = true) {
		if (!this._canControl()) return this;
		const moved = this._hasPassed();
		this._toStart(includeDelay);
		this._stop();
		if (moved) this._emit("rewind");
		return this;
	}
	/** Plays back to the start. Skips finished loops, except those that are `Incremental`. */
	smoothRewind() {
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
	complete(withCallbacks = false) {
		if (!this._canControl() || this.fullDuration === 1e400) return this;
		this._delayPassed = this._delaySeconds;
		this._backwards = false;
		this._seek(1e400, withCallbacks ? 0 : 2);
		return this;
	}
	/**
	* Goes to a time at once. Callbacks inside a sequence are not called.
	* @param seconds Counted with all loops, and without the delay.
	* @param andPlay Whether to play from there. Otherwise it pauses.
	*/
	goto(seconds, andPlay = false) {
		if (!this._canControl()) return this;
		this._delayPassed = this._delaySeconds;
		this._seek(Math.max(0, seconds), 2);
		if (!this._active) return this;
		if (andPlay) return this.play();
		this._stop();
		return this;
	}
	/**
	* Stops for good and forgets the tween.
	* @param complete Whether to go to the end first.
	*/
	kill(complete = false) {
		if (!this._active) return;
		if (complete) this.complete();
		if (!this._active) return;
		this._active = false;
		this._playing = false;
		this._linkHandle?.off();
		this._linkHandle = void 0;
		this._link = void 0;
		this._emit("kill");
		this._callbacks = {};
		this._settleWaits();
	}
	/** Reads the values to start from now instead of after the delay. */
	forceInit() {
		if (this._active) this._prepare();
		return this;
	}
	/**
	* For `await`: done when the tween completes, or is killed.
	* @example
	* await this.entity.doMoveX(5, 1).waitForCompletion();
	*/
	waitForCompletion() {
		return this._waitUntil(() => this._done);
	}
	/** For `await`: done when the tween is killed. */
	waitForKill() {
		return this._waitUntil(() => false);
	}
	/** For `await`: done when the tween starts for the first time, or is killed. */
	waitForStart() {
		return this._waitUntil(() => this._started);
	}
	/** For `await`: done when the tween is back at its start, or is killed. */
	waitForRewind() {
		return this._waitUntil(() => !this._hasPassed());
	}
	/** For `await`: done when a number of loops are finished, or the tween is killed. */
	waitForElapsedLoops(loops) {
		return this._waitUntil(() => this._loopsDone >= loops);
	}
	/** For `await`: done when the tween reached a time, counted with all loops, or is killed. */
	waitForPosition(seconds) {
		return this._waitUntil(() => this._at >= seconds);
	}
	/** @internal Works out how long it takes, for a sequence that needs to know beforehand. */
	_measure() {}
	/** @internal It is now in the first loop, with the same values. */
	_skipLoops(_time) {}
	/** @internal Lets time pass, from the manager. */
	_tick(seconds) {
		let step = seconds * this.timeScale;
		if (!this._playing || !(step > 0)) return;
		if (this._backwards) {
			this._seek(this._at - step, 0);
			if (!this._active || this._at > 0 || !this._backwards) return;
			this._stop();
			this._emit("rewind");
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
	_seek(to, flags, parentIncrements = 0) {
		if (!this._active || !this._prepare()) return;
		const silent = (flags & 1) !== 0;
		if (!silent) {
			if (!this._started) {
				this._started = true;
				this._emit("start");
			}
			if (!this._announcedPlay && this._playing && !this._parent) {
				this._announcedPlay = true;
				this._emit("play");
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
		if (this._loopKind === LoopType.Incremental) place.increments = place.cycle + parentIncrements * this.loops;
		else place.increments = parentIncrements;
		this._guard(() => this._apply(place, flags), true);
		this._moved();
		if (silent || !this._active) return;
		this._emit("update");
		const finished = this._loopsDone - loopsBefore;
		for (let i = 0; i < finished && this._active; i++) this._emit("stepComplete");
		if (!this._active || !this._done || wasDone) return;
		if (!this._parent) this._playing = false;
		this._emit("complete");
		if (this._parent || !this._active || !this._done) return;
		if (this._autoKill) this.kill();
		else this._emit("pause");
	}
	/** @internal Reacts to the entity it is linked to. */
	_followLink() {
		const link = this._link;
		if (!link || link.node.enabled === link.enabled) return;
		link.enabled = link.node.enabled;
		if (link.enabled) {
			if (link.behaviour === LinkBehaviour.PauseOnDisablePlayOnEnable || link.behaviour === LinkBehaviour.PlayOnEnable) this.play();
			else if (link.behaviour === LinkBehaviour.PauseOnDisableRestartOnEnable || link.behaviour === LinkBehaviour.RestartOnEnable) this.restart();
		} else if (link.behaviour === LinkBehaviour.KillOnDisable) this.kill();
		else if (link.behaviour === LinkBehaviour.CompleteOnDisable) this.complete();
		else if (link.behaviour === LinkBehaviour.RewindOnDisable) this.rewind();
		else if (link.behaviour.startsWith("Pause")) this.pause();
	}
	/** @internal Whether a setting can still be changed. */
	_canSet(method) {
		if (!this._active) return false;
		if (!this._ready && !this._parent) return true;
		console.warn(`tween: ${method} has no effect once a tween has started or is in a sequence.`);
		return false;
	}
	/** @internal Runs code of the game. In safe mode, an error does not stop other tweens. */
	_guard(run, killOnError = false) {
		if (!settings.safeMode) return run();
		try {
			run();
		} catch (error) {
			console.error("tween: an error was thrown in a tween.", this.target ?? this.id ?? "", error);
			if (killOnError) this.kill();
		}
	}
	/** @internal Back to the start, without callbacks and without pausing. */
	_toStart(includeDelay) {
		if (this._ready) this._seek(-1, 1);
		this._delayPassed = includeDelay ? 0 : this._delaySeconds;
	}
	/** Whether the tween is under the control of the game, and not of a sequence. */
	_canControl() {
		return this._active && !this._parent;
	}
	_hasPassed() {
		return this._at > 0 || this._done;
	}
	_stop() {
		if (!this._playing) return;
		this._playing = false;
		this._announcedPlay = false;
		this._emit("pause");
	}
	/** Reads the values to start from, the first time. False if that failed. */
	_prepare() {
		if (!this._ready) {
			this._ready = true;
			this._guard(() => this._initialize(), true);
		}
		return this._active;
	}
	_place(at) {
		const { _length: length, loops } = this;
		const passed = length > 0 ? Math.floor(at / length + 1e-9) : 0;
		const cycle = this._done ? loops - 1 : Math.min(passed, loops - 1);
		return {
			cycle,
			time: this._done ? length : Math.max(0, at - cycle * length),
			reversed: this._loopKind === LoopType.Yoyo && cycle % 2 === 1,
			complete: this._done,
			increments: 0
		};
	}
	_on(event, callback) {
		if (this._active) this._callbacks[event] = callback;
		return this;
	}
	_emit(event) {
		const callback = this._callbacks[event];
		if (callback) this._guard(() => callback(this));
	}
	_waitUntil(test) {
		return new Promise((resolve) => {
			if (!this._active || test()) resolve();
			else this._waits.push({
				test,
				resolve
			});
		});
	}
	/** Called whenever the position changed. */
	_moved() {
		if (this._waits.length > 0) this._settleWaits();
	}
	_settleWaits() {
		const waits = this._waits;
		this._waits = waits.filter(({ test }) => this._active && !test());
		for (const wait of waits) if (!this._waits.includes(wait)) wait.resolve();
	}
};
// src/values.ts
const numbers = {
	copy: (value) => value,
	difference: (from, to) => to - from,
	add: (value, change) => value + change,
	blend: (start, change, share) => start + change * share,
	length: Math.abs,
	round: Math.round
};
/** Vectors and colors: every field on its own. */
function fields(...keys) {
	const each = (value, change) => {
		for (const key of keys) value[key] = change(key);
		return value;
	};
	const copy = (value) => value.clone();
	return {
		copy,
		difference: (from, to) => each(copy(to), (key) => to[key] - from[key]),
		add: (value, change) => each(copy(value), (key) => value[key] + change[key]),
		blend: (start, change, share, out) => each(out, (key) => start[key] + change[key] * share),
		length: (change) => Math.hypot(...keys.map((key) => change[key])),
		round: (value) => each(value, (key) => Math.round(value[key]))
	};
}
const axis = new Vec3();
const turn = new Quat();
/** The turn from one rotation to another, the short way, around the axes of the parent. */
const rotations = {
	copy: (value) => value.clone(),
	difference: (from, to) => new Quat().mul2(to, new Quat().invert(from)).normalize(),
	add: (value, change) => new Quat().mul2(change, value),
	blend: (start, change, share, out) => {
		const sign = change.w < 0 ? -1 : 1;
		axis.set(change.x * sign, change.y * sign, change.z * sign);
		const sine = axis.length();
		if (sine < 1e-7) return out.copy(start);
		const angle = 2 * Math.atan2(sine, change.w * sign);
		turn.setFromAxisAngle(axis.mulScalar(1 / sine), angle * share / Math.PI * 180);
		return out.mul2(turn, start);
	},
	length: (change) => 2 * Math.acos(Math.min(1, Math.abs(change.w))) * 180 / Math.PI
};
/** Types the end over the start, one character after another. */
function typeText(from, to, share, hidden) {
	const before = [...from];
	const after = [...to];
	const length = Math.max(before.length, after.length);
	const typed = Math.round(length * Math.min(1, Math.max(0, share)));
	const rest = hidden ? after.slice(typed).map((char) => /\s/.test(char) ? char : hidden()) : before.slice(typed);
	return after.slice(0, typed).join("") + rest.join("");
}
const texts = {
	copy: (value) => value,
	difference: (_from, to) => to,
	add: (value, change) => value + change,
	blend: (start, change, share) => typeText(start, change, share),
	length: (change) => [...change].length
};
const colorsWithAlpha = fields("r", "g", "b", "a");
/** Most components keep the opacity apart from the color. */
const colorsWithoutAlpha = fields("r", "g", "b");
const types = [
	[Vec2, fields("x", "y")],
	[Vec3, fields("x", "y", "z")],
	[Vec4, fields("x", "y", "z", "w")],
	[Quat, rotations],
	[Color, colorsWithAlpha]
];
/** How to calculate with a value. Throws if tweens cannot animate it. */
function valueType(value) {
	if (typeof value === "number") return numbers;
	if (typeof value === "string") return texts;
	const type = types.find(([constructor]) => value instanceof constructor);
	if (!type) throw new TypeError("A tween can only animate a number, string, Vec2, Vec3, Vec4, Quat or Color, not " + (value === null ? "null" : typeof value));
	return type[1];
}
// src/tweener.ts
/** A tween with an ease: a {@link Tweener} or a {@link Motion}. */
var EasedTween = class extends Tween {
	_ease = resolveEase(settings.ease);
	_overshoot = settings.overshoot;
	_period = settings.period;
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
	setEase(ease, overshoot, period) {
		this._ease = resolveEase(ease);
		this._overshoot = overshoot ?? (isFlash(ease) ? 2 : settings.overshoot);
		this._period = period ?? settings.period;
		return this;
	}
	/** @internal */
	_apply(place, flags) {
		const { time, reversed, complete, increments } = place;
		const length = this._length;
		let passed = length > 0 ? time / length : Number(complete);
		if (reversed) passed = 1 - passed;
		this._move(this._easeAt(passed), increments, place, (flags & 1) !== 0);
	}
	/** @internal The first time, from 0 to 1, at which it is a share of the way. */
	_timeAt(share) {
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
	_easeAt(time) {
		return this._ease(time, this._overshoot, this._period);
	}
};
/** A tween along a way that is more than a start and an end: jumps, paths, shakes and punches. */
var Motion = class extends EasedTween {
	_steps;
	/** @internal */
	constructor(steps, duration) {
		super(duration, "Tweeners");
		this._steps = steps;
	}
	/** @internal */
	_initialize() {
		this._steps.begin();
	}
	/** @internal */
	_move(...args) {
		this._steps.move(...args);
	}
};
/**
* A tween of one value from a start to an end. The start is read when the tween starts, after its
* delay, so it goes on from wherever the value is then.
*/
var Tweener = class extends EasedTween {
	_access;
	_type;
	_start;
	/** The end as it was given, until the tween starts. Then what it is. */
	_end;
	_change;
	_buffer;
	_relative = false;
	_swap = false;
	_speed;
	_snap = false;
	/** @internal */
	constructor(access, end, duration) {
		super(duration, "Tweeners");
		this._access = access;
		const value = typeof end === "function" ? void 0 : this._read(end);
		this._type = this._access.type ?? valueType(value ?? this._access.get());
		this._end = value === void 0 ? end : this._type.copy(value);
	}
	/** Adds the end to the start: `doMoveX(2, 1).setRelative()` moves by 2 instead of to 2. */
	setRelative(relative = true) {
		if (this._start !== void 0) console.warn("tween: call setRelative before from, or use from({ relative: true }).");
		else if (this._canSet("setRelative")) this._relative = relative;
		return this;
	}
	/**
	* Makes the duration a speed, in units (or degrees, or characters) per second. Inside a sequence
	* the time it takes is measured when it is added.
	* @example
	* this.entity.doMove(target, 3).setSpeedBased(); // 3 units per second
	*/
	setSpeedBased(speedBased = true) {
		if (this._canSet("setSpeedBased")) this._speed = speedBased ? this._length : void 0;
		return this;
	}
	/** Rounds the value to whole numbers all the way. */
	setSnapping(snapping = true) {
		this._snap = snapping;
		return this;
	}
	from(first, second) {
		if (!this._canSet("from")) return this;
		const hasStart = second !== void 0 || first !== void 0 && !isFromOptions(first);
		const { immediate = true, relative = this._relative } = (hasStart ? second : first) ?? {};
		const { _access: access, _type: type } = this;
		this._guard(() => {
			if (hasStart) {
				const start = this._read(first);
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
	changeEndValue(end, options = {}) {
		return this._changeTo(void 0, end, options.duration, options.fromCurrent);
	}
	/** Changes the start while it plays, and starts over from there. */
	changeStartValue(start, options = {}) {
		return this._changeTo(start, void 0, options.duration);
	}
	/** Changes the start and the end while it plays, and starts over. */
	changeValues(start, end, options = {}) {
		return this._changeTo(start, end, options.duration);
	}
	/** @internal */
	_measure() {
		if (this._speed === void 0) return;
		const { _access: access, _type: type } = this;
		this._guard(() => {
			const start = this._start ?? type.copy(access.get());
			const end = this._resolveEnd();
			const change = this._relative ? end : type.difference(start, end);
			this._setSpeed(type.length(change));
		}, true);
	}
	/** @internal */
	_initialize() {
		const { _access: access, _type: type } = this;
		if (this._swap) this._swapEnds();
		this._start ??= type.copy(access.get());
		const end = this._resolveEnd();
		this._end = this._relative ? type.add(this._start, end) : end;
		this._relative = false;
		this._update();
	}
	/** @internal */
	_move(share, increments) {
		const { _type: type } = this;
		let value = type.blend(this._start, this._change, share + increments, this._buffer);
		if (this._snap && type.round) value = type.round(value);
		this._access.set(value);
	}
	_read(input) {
		return this._access.convert ? this._access.convert(input) : input;
	}
	_resolveEnd() {
		if (typeof this._end === "function") this._end = this._read(this._end());
		return this._end;
	}
	/** The current value becomes the end, and the end the start. */
	_swapEnds() {
		const { _type: type } = this;
		const current = type.copy(this._access.get());
		const end = this._resolveEnd();
		this._start = this._relative ? type.add(current, end) : end;
		this._end = current;
		this._relative = false;
		this._swap = false;
	}
	/** Works out what follows from the start and the end. */
	_update() {
		this._change = this._type.difference(this._start, this._end);
		this._buffer ??= this._type.copy(this._start);
		if (this._speed !== void 0) this._setSpeed(this._type.length(this._change));
	}
	_setSpeed(distance) {
		if (this._parent) return;
		this._length = this._speed > 0 ? distance / this._speed : 0;
	}
	_changeTo(start, end, duration, fromCurrent = false) {
		if (!this.isActive || this._parent) return this;
		const { _type: type } = this;
		this.forceInit();
		if (!this.isActive) return this;
		this._guard(() => {
			if (start !== void 0) this._start = type.copy(this._read(start));
			else if (fromCurrent) this._start = type.copy(this._access.get());
			if (end !== void 0) this._end = type.copy(this._read(end));
			if (duration !== void 0) {
				if (this._speed === void 0) this._length = Math.max(0, duration);
				else this._speed = duration;
			}
			this._update();
			this._toStart(false);
		}, true);
		return this;
	}
};
function isFromOptions(value) {
	return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype && Object.keys(value).every((key) => key === "immediate" || key === "relative");
}
// src/motion.ts
/** Moves through offsets around the value at the start, and ends where it began. */
function offsets(access, duration, frames) {
	const start = new Vec3();
	const value = new Vec3();
	let list = [];
	return new Motion({
		begin() {
			start.copy(access.get());
			list = frames();
		},
		move(share) {
			const next = list.findIndex(({ at }) => at >= share);
			const to = list[next < 0 ? list.length - 1 : next];
			const from = list[next - 1] ?? {
				at: 0,
				offset: Vec3.ZERO
			};
			const part = to.at > from.at ? (share - from.at) / (to.at - from.at) : 1;
			const smooth = 1 - (1 - Math.min(1, Math.max(0, part))) ** 2;
			value.lerp(from.offset, to.offset, smooth);
			access.set(value.add(start));
		}
	}, duration).setEase("Linear");
}
function countOf(vibrato, duration) {
	return Math.max(2, Math.round(vibrato * duration));
}
/** @internal */
function punch(access, amount, duration, vibrato = 10, elasticity = 1) {
	const direction = amount.clone();
	const back = -Math.min(1, Math.max(0, elasticity));
	return offsets(access, duration, () => {
		const count = countOf(vibrato, duration);
		const total = count * (count + 1) / 2;
		let at = 0;
		return Array.from({ length: count }, (_, i) => {
			at += (i + 1) / total;
			const strength = (1 - i / count) * (i % 2 === 0 ? 1 : back);
			const isLast = i === count - 1;
			return {
				at: isLast ? 1 : at,
				offset: isLast ? new Vec3() : direction.clone().mulScalar(strength)
			};
		});
	});
}
/** @internal */
function shake(access, duration, strength = 1, vibrato = 10, randomness = 90, fadeOut = true, mode = ShakeRandomness.Full, flat = false) {
	const reach = typeof strength === "number" ? new Vec3(strength, strength, flat ? 0 : strength) : strength.clone();
	return offsets(access, duration, () => {
		const count = countOf(vibrato, duration);
		const direction = new Vec3();
		let angle = Math.random() * 360;
		return Array.from({ length: count }, (_, i) => {
			const offset = new Vec3();
			if (i < count - 1) {
				const turn = Math.random() * randomness * (mode === ShakeRandomness.Harmonic ? .5 : 1);
				angle += 180 + (Math.random() < .5 ? -turn : turn);
				const radians = angle * Math.PI / 180;
				const depth = (Math.random() * 2 - 1) * Math.min(1, randomness / 90);
				direction.set(Math.cos(radians), Math.sin(radians), depth);
				const fade = fadeOut ? 1 - i / count : 1;
				offset.mul2(direction, reach).mulScalar(fade);
			}
			return {
				at: (i + 1) / count,
				offset
			};
		});
	});
}
/** @internal */
function jump(access, end, power, jumps, duration) {
	const target = end.clone();
	const start = new Vec3();
	const value = new Vec3();
	const count = Math.max(1, Math.floor(jumps));
	return new Motion({
		begin: () => void start.copy(access.get()),
		move(share, increments) {
			const part = share >= 1 ? 0 : share * count % 1;
			value.sub2(target, start).mulScalar(share + increments).add(start);
			value.y += power * 4 * part * (1 - part);
			access.set(value);
		}
	}, duration).setEase("Linear");
}
/** A way through points at an even speed. Made by `doPath` and `doLocalPath`. */
var PathMotion = class extends Motion {
	/** @internal */ _curve;
	/** How long the way is, in units. 0 until the tween starts, or `forceInit` is called. */
	get pathLength() {
		return this._curve?.length ?? 0;
	}
	/** The position at a share of the way, from 0 to 1. Null until the tween starts. */
	getPoint(share) {
		return this._curve?.point(share, new Vec3()) ?? null;
	}
	/** Points along the way, for example to draw it. Empty until the tween starts. */
	getPoints(count = 50) {
		const curve = this._curve;
		if (!curve) return [];
		const last = Math.max(1, count - 1);
		return Array.from({ length: count }, (_, i) => curve.point(i / last, new Vec3()));
	}
	/** Goes to a point at once. 0 is the start, 1 the first point that was given. */
	gotoWaypoint(index, andPlay = false) {
		const at = this.forceInit()._curve?.waypoints[index];
		if (at !== void 0) this.goto(this._timeAt(at) * this.duration, andPlay);
		return this;
	}
};
const STEPS_PER_SEGMENT = 24;
/** @internal A curve measured in small straight parts, to go along it at an even speed. */
var Curve3 = class {
	length;
	/** The share of the way at which each point is. */
	waypoints = [0];
	_points;
	_distances = [0];
	constructor(start, points, type, closed) {
		this._points = [start.clone()];
		const ends = [];
		const segments = type === PathType.CubicBezier ? bezierSegments(start, points, closed) : pointSegments(start, points, type, closed);
		const steps = type === PathType.Linear ? 1 : STEPS_PER_SEGMENT;
		for (const segment of segments) {
			for (let i = 1; i <= steps; i++) this._points.push(segment(i / steps));
			ends.push(this._points.length - 1);
		}
		let distance = 0;
		for (let i = 1; i < this._points.length; i++) {
			distance += this._points[i].distance(this._points[i - 1]);
			this._distances.push(distance);
		}
		this.length = distance;
		for (const end of ends) this.waypoints.push(distance ? this._distances[end] / distance : 1);
	}
	/** The position at a share of the way. Goes on straight before the start and after the end. */
	point(share, out) {
		const i = this._segment(share);
		const from = this._distances[i - 1];
		const size = this._distances[i] - from;
		const part = size > 0 ? (share * this.length - from) / size : 0;
		const a = this._points[i - 1];
		const b = this._points[i];
		return out.set(a.x + (b.x - a.x) * part, a.y + (b.y - a.y) * part, a.z + (b.z - a.z) * part);
	}
	_segment(share) {
		const distance = share * this.length;
		let low = 1;
		let high = this._distances.length - 1;
		while (low < high) {
			const middle = low + high >> 1;
			if (this._distances[middle] < distance) low = middle + 1;
			else high = middle;
		}
		return low;
	}
};
function pointSegments(start, points, type, closed) {
	const all = [start, ...points];
	const count = all.length;
	const at = (i) => {
		if (closed) return all[(i + count) % count];
		if (i >= 0 && i < count) return all[i];
		const edge = i < 0 ? 0 : count - 1;
		return new Vec3().copy(all[edge]).mulScalar(2).sub(all[i < 0 ? 1 : count - 2]);
	};
	return Array.from({ length: closed ? count : count - 1 }, (_, i) => {
		const [p0, p1, p2, p3] = [
			at(i - 1),
			at(i),
			at(i + 1),
			at(i + 2)
		];
		if (type === PathType.Linear) return (t) => new Vec3().lerp(p1, p2, t);
		const axis = (key, t) => .5 * (2 * p1[key] + (p2[key] - p0[key]) * t + (2 * p0[key] - 5 * p1[key] + 4 * p2[key] - p3[key]) * t * t + (3 * p1[key] - p0[key] - 3 * p2[key] + p3[key]) * t ** 3);
		return (t) => new Vec3(axis("x", t), axis("y", t), axis("z", t));
	});
}
function bezierSegments(start, points, closed) {
	if (points.length === 0 || points.length % 3 !== 0) throw new Error("A CubicBezier path needs three points for each part: end, control, control.");
	const segments = [];
	let from = start;
	for (let i = 0; i < points.length; i += 3) {
		const [a, b, c, d] = [
			from,
			points[i + 1],
			points[i + 2],
			points[i]
		];
		const axis = (key, t) => {
			const u = 1 - t;
			return u ** 3 * a[key] + 3 * u * u * t * b[key] + 3 * u * t * t * c[key] + t ** 3 * d[key];
		};
		segments.push((t) => new Vec3(axis("x", t), axis("y", t), axis("z", t)));
		from = d;
	}
	const last = from;
	if (closed) segments.push((t) => new Vec3().lerp(last, start, t));
	return segments;
}
/** @internal */
function path(access, points, duration, options = {}) {
	const { type = PathType.CatmullRom, closed = false, relative = false, lookAt, onWaypoint } = options;
	const up = options.up ?? Vec3.UP;
	const given = points.map((point) => point.clone());
	if (given.length === 0) throw new Error("A path needs at least one point.");
	const value = new Vec3();
	const ahead = new Vec3();
	const loop = new Vec3();
	/** How many points are at or behind where it is. */
	let passed = 0;
	let last = {
		cycle: 0,
		time: 0,
		reversed: false,
		complete: false,
		increments: 0
	};
	const motion = new PathMotion({
		begin() {
			const start = access.get().clone();
			const absolute = relative ? given.map((point) => new Vec3().add2(start, point)) : given;
			motion._curve = new Curve3(start, absolute, type, closed);
		},
		move(share, increments, place, silent) {
			const curve = motion._curve;
			curve.point(share, value);
			curve.point(1, loop).sub(curve.point(0, ahead)).mulScalar(increments);
			access.set(value.add(loop));
			if (lookAt === true) {
				const forwards = share < 1;
				curve.point(forwards ? Math.min(1, share + .002) : 1.002, ahead).add(loop);
				if (ahead.distance(value) > 1e-6) access.face(ahead, up);
			} else if (lookAt) access.faceWorld(lookAt instanceof Vec3 ? lookAt : lookAt.getPosition(), up);
			if (!onWaypoint) return;
			const now = curve.waypoints.filter((at) => at <= share + 1e-9).length;
			const previous = last;
			last = place;
			if (silent || place.cycle < previous.cycle) {
				passed = share > 0 ? now : 0;
				return;
			}
			const goTo = (count) => {
				while (passed < count) onWaypoint(passed++);
				while (passed > count) onWaypoint(--passed);
			};
			if (place.cycle > previous.cycle) {
				goTo(previous.reversed ? 1 : curve.waypoints.length);
				if (!place.reversed && !previous.reversed) passed = 0;
			}
			goTo(now);
		}
	}, duration);
	return motion.setEase("Linear");
}
const rotation$1 = new Quat();
const matrix = new Mat4();
const direction = new Vec3();
const side = new Vec3();
/** @internal The rotation whose front (-Z) points from one position to another. Null if they are the same. */
function facing(from, to, up) {
	direction.sub2(to, from);
	if (direction.lengthSq() < 1e-12) return null;
	const isAlong = side.cross(direction.normalize(), up).lengthSq() < 1e-10;
	const sideways = Math.abs(direction.z) < .9 ? Vec3.BACK : Vec3.UP;
	return rotation$1.setFromMat4(matrix.setLookAt(from, to, isAlong ? sideways : up));
}
// src/shortcuts/shared.ts
/** Adds methods to a class of the engine, except those it has already. */
function install(prototype, methods) {
	for (const [name, value] of Object.entries(methods)) {
		if (name in prototype) continue;
		Object.defineProperty(prototype, name, {
			value,
			configurable: true,
			writable: true
		});
	}
}
/** Sets what a tween belongs to, and kills it along with the entity. */
function bind(target, tween) {
	tween.target = target;
	const node = target instanceof GraphNode ? target : target instanceof Component ? target.entity : void 0;
	if (node) tween.setLink(node);
	return tween;
}
function animate(target, access, end, duration) {
	return bind(target, new Tweener(access, end, duration));
}
/** Animates a property whose setter copies what it is given, as those of the engine do. */
function animateKey(target, key, end, duration, options = {}) {
	return animate(target, {
		get: () => target[key],
		set(value) {
			target[key] = value;
			options.after?.();
		},
		...options.type ? { type: options.type } : {}
	}, end, duration);
}
// src/shortcuts/transform.ts
function position(node, space) {
	return space === "world" ? {
		get: () => node.getPosition(),
		set: (value) => node.setPosition(value)
	} : {
		get: () => node.getLocalPosition(),
		set: (value) => node.setLocalPosition(value)
	};
}
function scale(node) {
	return {
		get: () => node.getLocalScale(),
		set: (value) => node.setLocalScale(value)
	};
}
/** One axis of a vector. The others are read each time, so other tweens can move them. */
function axisOf(access, axis) {
	const buffer = new Vec3();
	return {
		get: () => access.get()[axis],
		set(value) {
			buffer.copy(access.get())[axis] = value;
			access.set(buffer);
		}
	};
}
const toVector = (value) => typeof value === "number" ? new Vec3(value, value, value) : value;
function rotation(node, space) {
	return space === "world" ? {
		get: () => node.getRotation(),
		set: (value) => node.setRotation(value)
	} : {
		get: () => node.getLocalRotation(),
		set: (value) => node.setLocalRotation(value)
	};
}
/** Angles that are added to the rotation at the start. */
function addedAngles({ get, set }, around) {
	const start = new Quat();
	const added = new Quat();
	return {
		get() {
			start.copy(get());
			return new Vec3();
		},
		set(value) {
			added.setFromEulerAngles(value);
			set(around === "outer" ? added.mul(start) : added.mul2(start, added));
		}
	};
}
function rotate(node, space, end, duration, mode = RotateMode.Fast) {
	switch (mode) {
		case RotateMode.LocalAxisAdd: return animate(node, addedAngles(rotation(node, space), "own"), end, duration);
		case RotateMode.WorldAxisAdd: return animate(node, addedAngles(rotation(node, "world"), "outer"), end, duration);
		case RotateMode.FastBeyond360: return animate(node, space === "world" ? {
			get: () => node.getEulerAngles(),
			set: (value) => node.setEulerAngles(value)
		} : {
			get: () => node.getLocalEulerAngles(),
			set: (v) => node.setLocalEulerAngles(v)
		}, end, duration);
		default: {
			const convert = (angles) => new Quat().setFromEulerAngles(angles);
			return animate(node, {
				...rotation(node, space),
				convert
			}, end, duration);
		}
	}
}
const seen = new Vec3();
/** The rotation in which a node faces a target. The one it has if it is at the target. */
function lookRotation(node, target, ignore, up = Vec3.UP) {
	const from = node.getPosition();
	seen.copy(target);
	if (ignore) seen[ignore] = from[ignore];
	return facing(from, seen, up) ?? node.getRotation();
}
const positionOf = (target) => target instanceof GraphNode ? target.getPosition() : target;
/** Hands on only what changed since the last frame, so others can change the value too. */
function changes(add) {
	const last = new Vec3();
	const change = new Vec3();
	return {
		get: () => last.set(0, 0, 0).clone(),
		set(value) {
			add(change.sub2(value, last));
			last.copy(value);
		}
	};
}
/** The same for angles, which cannot be subtracted. */
function turns({ get, set }, around) {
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
			if (around === "outer") set(change.mul2(now, last).mul(get()));
			else set(change.mul2(get(), last).mul(now));
			last.copy(now);
		}
	};
}
install(GraphNode.prototype, {
	doMove(end, duration) {
		return animate(this, position(this, "world"), end, duration);
	},
	doMoveX(end, duration) {
		return animate(this, axisOf(position(this, "world"), "x"), end, duration);
	},
	doMoveY(end, duration) {
		return animate(this, axisOf(position(this, "world"), "y"), end, duration);
	},
	doMoveZ(end, duration) {
		return animate(this, axisOf(position(this, "world"), "z"), end, duration);
	},
	doLocalMove(end, duration) {
		return animate(this, position(this, "local"), end, duration);
	},
	doLocalMoveX(end, duration) {
		return animate(this, axisOf(position(this, "local"), "x"), end, duration);
	},
	doLocalMoveY(end, duration) {
		return animate(this, axisOf(position(this, "local"), "y"), end, duration);
	},
	doLocalMoveZ(end, duration) {
		return animate(this, axisOf(position(this, "local"), "z"), end, duration);
	},
	doRotate(end, duration, mode) {
		return rotate(this, "world", end, duration, mode);
	},
	doLocalRotate(end, duration, mode) {
		return rotate(this, "local", end, duration, mode);
	},
	doRotateQuaternion(end, duration) {
		return animate(this, rotation(this, "world"), end, duration);
	},
	doLocalRotateQuaternion(end, duration) {
		return animate(this, rotation(this, "local"), end, duration);
	},
	doLookAt(target, duration, ignore, up) {
		const access = {
			...rotation(this, "world"),
			convert: (at) => lookRotation(this, at, ignore, up).clone(),
			type: valueType(Quat.IDENTITY)
		};
		return animate(this, access, () => positionOf(target), duration);
	},
	doDynamicLookAt(target, duration, ignore, up) {
		const type = valueType(Quat.IDENTITY);
		const start = new Quat();
		const value = new Quat();
		const motion = new Motion({
			begin: () => void start.copy(this.getRotation()),
			move: (share) => {
				const change = type.difference(start, lookRotation(this, positionOf(target), ignore, up));
				this.setRotation(type.blend(start, change, share, value));
			}
		}, duration);
		return bind(this, motion);
	},
	doScale(end, duration) {
		return animate(this, {
			...scale(this),
			convert: toVector
		}, end, duration);
	},
	doScaleX(end, duration) {
		return animate(this, axisOf(scale(this), "x"), end, duration);
	},
	doScaleY(end, duration) {
		return animate(this, axisOf(scale(this), "y"), end, duration);
	},
	doScaleZ(end, duration) {
		return animate(this, axisOf(scale(this), "z"), end, duration);
	},
	doJump(end, power, jumps, duration) {
		return bind(this, jump(position(this, "world"), end, power, jumps, duration));
	},
	doLocalJump(end, power, jumps, duration) {
		return bind(this, jump(position(this, "local"), end, power, jumps, duration));
	},
	doPath(points, duration, options) {
		const face = (at, up) => {
			const turned = facing(this.getPosition(), at, up);
			if (turned) this.setRotation(turned);
		};
		const access = {
			...position(this, "world"),
			face,
			faceWorld: face
		};
		return bind(this, path(access, points, duration, options));
	},
	doLocalPath(points, duration, options) {
		const access = {
			...position(this, "local"),
			face: (at, up) => {
				const turned = facing(this.getLocalPosition(), at, up);
				if (turned) this.setLocalRotation(turned);
			},
			faceWorld: (at, up) => {
				const turned = facing(this.getPosition(), at, up);
				if (turned) this.setRotation(turned);
			}
		};
		return bind(this, path(access, points, duration, options));
	},
	doPunchPosition(amount, duration, vibrato, elasticity) {
		return bind(this, punch(position(this, "local"), amount, duration, vibrato, elasticity));
	},
	doPunchRotation(amount, duration, vibrato, elasticity) {
		const access = addedAngles(rotation(this, "local"), "own");
		return bind(this, punch(access, amount, duration, vibrato, elasticity));
	},
	doPunchScale(amount, duration, vibrato, elasticity) {
		return bind(this, punch(scale(this), toVector(amount), duration, vibrato, elasticity));
	},
	doShakePosition(duration, strength, vibrato, randomness, fadeOut, mode) {
		const access = position(this, "local");
		return bind(this, shake(access, duration, strength, vibrato, randomness, fadeOut, mode));
	},
	doShakeRotation(duration, strength = 90, vibrato, randomness, fadeOut, mode) {
		const access = addedAngles(rotation(this, "local"), "own");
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
		return animate(this, turns(rotation(this, "world"), "outer"), by, duration);
	},
	doBlendableLocalRotateBy(by, duration) {
		return animate(this, turns(rotation(this, "local"), "own"), by, duration);
	},
	doBlendableScaleBy(by, duration) {
		const access = changes((change) => this.setLocalScale(change.add(this.getLocalScale())));
		return animate(this, {
			...access,
			convert: toVector
		}, by, duration);
	}
});
// src/shortcuts/components.ts
/** The color without its alpha, which most components keep apart. */
function rgb(target, key, end, duration, after) {
	return animateKey(target, key, end, duration, {
		type: colorsWithoutAlpha,
		...after ? { after } : {}
	});
}
/** Adds only what changed since the last frame, so that several tweens can share a color. */
function blendableRgb(target, key, end, duration, after) {
	const object = target;
	const name = key;
	const last = new Color(0, 0, 0);
	const next = new Color();
	const goal = end.clone();
	return animate(target, {
		type: colorsWithoutAlpha,
		get: () => last.set(0, 0, 0).clone(),
		set(value) {
			next.copy(object[name]);
			for (const channel of [
				"r",
				"g",
				"b"
			]) next[channel] += value[channel] - last[channel];
			last.copy(value);
			object[name] = next;
			after?.();
		}
	}, () => colorsWithoutAlpha.difference(object[name], goal), duration);
}
/** The width and height of something, as one value. */
function size(target, end, duration) {
	return animate(target, {
		get: () => new Vec2(target.width, target.height),
		set(value) {
			target.width = value.x;
			target.height = value.y;
		}
	}, end, duration);
}
install(CameraComponent.prototype, {
	doColor(end, duration) {
		return animateKey(this, "clearColor", end, duration);
	},
	doFov(end, duration) {
		return animateKey(this, "fov", end, duration);
	},
	doOrthoHeight(end, duration) {
		return animateKey(this, "orthoHeight", end, duration);
	},
	doNearClip(end, duration) {
		return animateKey(this, "nearClip", end, duration);
	},
	doFarClip(end, duration) {
		return animateKey(this, "farClip", end, duration);
	},
	doRect(end, duration) {
		return animateKey(this, "rect", end, duration);
	},
	doShakePosition(duration, strength = .5, vibrato, randomness, fadeOut) {
		const { entity } = this;
		const start = new Vec3();
		const offset = new Vec3();
		const motion = shake({
			get() {
				start.copy(entity.getLocalPosition());
				return Vec3.ZERO;
			},
			set(value) {
				entity.getLocalRotation().transformVector(value, offset);
				entity.setLocalPosition(offset.add(start));
			}
		}, duration, strength, vibrato, randomness, fadeOut, void 0, true);
		return bind(this, motion);
	}
});
install(LightComponent.prototype, {
	doColor(end, duration) {
		return rgb(this, "color", end, duration);
	},
	doBlendableColor(end, duration) {
		return blendableRgb(this, "color", end, duration);
	},
	doIntensity(end, duration) {
		return animateKey(this, "intensity", end, duration);
	},
	doRange(end, duration) {
		return animateKey(this, "range", end, duration);
	},
	doShadowIntensity(end, duration) {
		return animateKey(this, "shadowIntensity", end, duration);
	},
	doInnerConeAngle(end, duration) {
		return animateKey(this, "innerConeAngle", end, duration);
	},
	doOuterConeAngle(end, duration) {
		return animateKey(this, "outerConeAngle", end, duration);
	}
});
const letters = "abcdefghijklmnopqrstuvwxyz";
const scrambles = {
	[ScrambleMode.None]: "",
	[ScrambleMode.All]: `${letters}${letters.toUpperCase()}0123456789`,
	[ScrambleMode.Uppercase]: letters.toUpperCase(),
	[ScrambleMode.Lowercase]: letters,
	[ScrambleMode.Numerals]: "0123456789"
};
function setText(element, text) {
	element.font?.updateTextures?.(text.replace(/[\r\n\t]/g, ""));
	element.text = text;
}
function anchorPosition(element, axis) {
	const { entity } = element;
	return {
		get: () => entity.getLocalPosition()[axis],
		set(value) {
			const { x, y, z } = entity.getLocalPosition();
			entity.setLocalPosition(axis === "x" ? value : x, axis === "y" ? value : y, z);
		}
	};
}
install(ElementComponent.prototype, {
	doColor(end, duration) {
		return rgb(this, "color", end, duration);
	},
	doBlendableColor(end, duration) {
		return blendableRgb(this, "color", end, duration);
	},
	doFade(end, duration) {
		return animateKey(this, "opacity", end, duration);
	},
	doAnchorPos(end, duration) {
		const { entity } = this;
		return animate(this, {
			get: () => new Vec2(entity.getLocalPosition().x, entity.getLocalPosition().y),
			set: ({ x, y }) => entity.setLocalPosition(x, y, entity.getLocalPosition().z)
		}, end, duration);
	},
	doAnchorPosX(end, duration) {
		return animate(this, anchorPosition(this, "x"), end, duration);
	},
	doAnchorPosY(end, duration) {
		return animate(this, anchorPosition(this, "y"), end, duration);
	},
	doSize(end, duration) {
		return size(this, end, duration);
	},
	doWidth(end, duration) {
		return animateKey(this, "width", end, duration);
	},
	doHeight(end, duration) {
		return animateKey(this, "height", end, duration);
	},
	doAnchor(end, duration) {
		return animateKey(this, "anchor", end, duration);
	},
	doPivot(end, duration) {
		return animateKey(this, "pivot", end, duration);
	},
	doMargin(end, duration) {
		return animateKey(this, "margin", end, duration);
	},
	doFontSize(end, duration) {
		return animateKey(this, "fontSize", end, duration);
	},
	doOutlineColor(end, duration) {
		return animateKey(this, "outlineColor", end, duration);
	},
	doOutlineThickness(end, duration) {
		return animateKey(this, "outlineThickness", end, duration);
	},
	doText(end, duration, { scramble = ScrambleMode.None, append = false } = {}) {
		const characters = [...scrambles[scramble] ?? scramble];
		const random = () => characters[Math.floor(Math.random() * characters.length)];
		const hidden = characters.length > 0 ? random : void 0;
		const access = {
			type: {
				...valueType(""),
				blend(start, text, share) {
					if (!append) return typeText(start, text, share, hidden);
					return start + typeText("", text.slice(start.length), share, hidden);
				}
			},
			get: () => this.text ?? "",
			set: (text) => setText(this, text)
		};
		return animate(this, access, append ? () => (this.text ?? "") + end : end, duration).setEase(Ease.Linear);
	},
	doCounter(from, to, duration, format = (value) => Math.round(value).toLocaleString("en-US")) {
		return animate(this, {
			get: () => from,
			set: (value) => setText(this, format(value))
		}, to, duration);
	}
});
install(SpriteComponent.prototype, {
	doColor(end, duration) {
		return rgb(this, "color", end, duration);
	},
	doBlendableColor(end, duration) {
		return blendableRgb(this, "color", end, duration);
	},
	doFade(end, duration) {
		return animateKey(this, "opacity", end, duration);
	},
	doSize(end, duration) {
		return size(this, end, duration);
	}
});
const sound = {
	doFade(end, duration) {
		return animateKey(this, "volume", end, duration);
	},
	doPitch(end, duration) {
		return animateKey(this, "pitch", end, duration);
	}
};
for (const type of [
	SoundComponent,
	SoundSlot,
	SoundInstance
]) install(type.prototype, sound);
install(AnimComponent.prototype, {
	doSpeed(end, duration) {
		return animateKey(this, "speed", end, duration);
	},
	doFloat(name, end, duration) {
		return animate(this, {
			get: () => this.getFloat(name),
			set: (value) => this.setFloat(name, value)
		}, end, duration);
	}
});
install(AnimComponentLayer.prototype, { doWeight(end, duration) {
	return animateKey(this, "weight", end, duration);
} });
function scrollAxis(view, axis) {
	return {
		get: () => view.scroll[axis],
		set(value) {
			const { x, y } = view.scroll;
			view.scroll = axis === "x" ? new Vec2(value, y) : new Vec2(x, value);
		}
	};
}
install(ScrollViewComponent.prototype, {
	doScroll(end, duration) {
		return animateKey(this, "scroll", end, duration);
	},
	doScrollX(end, duration) {
		return animate(this, scrollAxis(this, "x"), end, duration);
	},
	doScrollY(end, duration) {
		return animate(this, scrollAxis(this, "y"), end, duration);
	}
});
install(ScrollbarComponent.prototype, { doValue(end, duration) {
	return animateKey(this, "value", end, duration);
} });
install(LayoutGroupComponent.prototype, {
	doSpacing(end, duration) {
		return animateKey(this, "spacing", end, duration);
	},
	doPadding(end, duration) {
		return animateKey(this, "padding", end, duration);
	}
});
const parameters = { doFloat(name, end, duration) {
	return animate(this, {
		get: () => Number(this.getParameter(name)?.data ?? 0),
		set: (value) => this.setParameter(name, value)
	}, end, duration);
} };
for (const type of [Material, MeshInstance]) install(type.prototype, parameters);
/** A property of a material, which has to be told that it changed. */
function ofMaterial(material, key, end, duration) {
	const after = () => material.update();
	return animateKey(material, key, end, duration, { after });
}
install(StandardMaterial.prototype, {
	doColor(end, duration) {
		return rgb(this, "diffuse", end, duration, () => this.update());
	},
	doBlendableColor(end, duration) {
		return blendableRgb(this, "diffuse", end, duration, () => this.update());
	},
	doFade(end, duration) {
		return ofMaterial(this, "opacity", end, duration);
	},
	doEmissive(end, duration) {
		return rgb(this, "emissive", end, duration, () => this.update());
	},
	doEmissiveIntensity(end, duration) {
		return ofMaterial(this, "emissiveIntensity", end, duration);
	},
	doGloss(end, duration) {
		return ofMaterial(this, "gloss", end, duration);
	},
	doMetalness(end, duration) {
		return ofMaterial(this, "metalness", end, duration);
	},
	doOffset(end, duration) {
		return ofMaterial(this, "diffuseMapOffset", end, duration);
	},
	doTiling(end, duration) {
		return ofMaterial(this, "diffuseMapTiling", end, duration);
	}
});
install(AppBase.prototype, { doTimeScale(end, duration) {
	return animateKey(this, "timeScale", end, duration).setUpdate(true);
} });
// src/sequence.ts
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
var Sequence = class extends Tween {
	_items = [];
	/** Where the last item starts, for `join`. */
	_lastStart = 0;
	_cycle = 0;
	_time = 0;
	/** Whether it has not moved since it is at the start, so a callback there is still due. */
	_fresh = true;
	/** Counts moves, to notice that a callback moved the sequence itself. */
	_moves = 0;
	/** @internal */
	constructor() {
		super(0, "Sequences");
	}
	/** Adds a tween at the end. */
	append(tween) {
		return this._add(tween, this._length);
	}
	/** Adds a tween that starts together with the last one that was added. */
	join(tween) {
		return this._add(tween, this._lastStart);
	}
	/** Adds a tween at a time in seconds, over what is there already. */
	insert(time, tween) {
		return this._add(tween, Math.max(0, time));
	}
	/** Adds a tween at the start, and moves everything else back. */
	prepend(tween) {
		if (!this._accepts(tween)) return this;
		this._shift(this._timeOf(tween));
		return this._add(tween, 0);
	}
	/** Adds a pause at the end. */
	appendInterval(seconds) {
		if (!this._canSet("appendInterval")) return this;
		this._lastStart = this._length;
		this._length += Math.max(0, seconds);
		return this;
	}
	/** Adds a pause at the start. */
	prependInterval(seconds) {
		if (this._canSet("prependInterval")) this._shift(Math.max(0, seconds));
		return this;
	}
	/** Calls a function at the end of what was added so far. */
	appendCallback(callback) {
		return this.insertCallback(this._length, callback);
	}
	/** Calls a function when the last tween that was added starts. */
	joinCallback(callback) {
		return this.insertCallback(this._lastStart, callback);
	}
	/** Calls a function at the start. */
	prependCallback(callback) {
		if (this._canSet("prependCallback")) this._items.unshift({
			start: 0,
			end: 0,
			callback
		});
		return this;
	}
	/**
	* Calls a function at a time in seconds. It is called in each loop, and also when the sequence
	* plays backwards over it.
	*/
	insertCallback(time, callback) {
		if (!this._canSet("insertCallback")) return this;
		const start = Math.max(0, time);
		this._insert({
			start,
			end: start,
			callback
		});
		return this;
	}
	/** Stops for good, with all tweens inside. */
	kill(complete = false) {
		if (!this.isActive) return;
		super.kill(complete);
		if (this.isActive) return;
		const items = this._items;
		this._items = [];
		for (const { tween } of items) tween?.kill();
	}
	/** @internal */
	_skipLoops(time) {
		this._cycle = 0;
		this._time = time;
	}
	/** @internal The tweens inside read their values when it is their turn. */
	_initialize() {}
	/** @internal */
	_apply({ cycle, time, increments }, flags) {
		const move = ++this._moves;
		const inside = increments;
		const incremental = this._loopKind === LoopType.Incremental;
		const incrementsOf = (loop) => incremental ? inside - cycle + loop : inside;
		let loop = this._cycle;
		let from = this._time;
		let fresh = this._fresh;
		this._cycle = cycle;
		this._time = time;
		this._fresh = false;
		if ((flags & 1) !== 0 && !incremental && loop !== cycle) {
			if (this._loopKind === LoopType.Yoyo && (cycle - loop) % 2 !== 0) from = this._length - from;
			loop = cycle;
			fresh = false;
		}
		const run = (to) => {
			this._run(loop, from, to, fresh, incrementsOf(loop), flags, move);
			return this.isActive && this._moves === move;
		};
		while (loop < cycle) {
			if (!run(this._length)) return;
			loop++;
			from = 0;
			fresh = this._loopKind !== LoopType.Yoyo;
			if (fresh) this._run(loop, this._length, 0, false, incrementsOf(loop), 1, move);
		}
		while (loop > cycle) {
			if (!run(0)) return;
			loop--;
			from = this._length;
			fresh = this._loopKind !== LoopType.Yoyo;
			if (fresh) this._run(loop, 0, this._length, false, incrementsOf(loop), 1, move);
		}
		if (!run(time)) return;
		if (this.fullPosition === 0 && !this.isComplete) this._fresh = true;
	}
	/** Moves within one loop. Loops that play backwards count their time from the end. */
	_run(loop, first, last, fresh, increments, flags, move) {
		const reversed = this._loopKind === LoopType.Yoyo && loop % 2 === 1;
		const from = reversed ? this._length - first : first;
		const to = reversed ? this._length - last : last;
		const forwards = reversed ? last <= first && last !== first : last >= first;
		const withCallbacks = (flags & 3) === 0;
		const items = forwards ? this._items : [...this._items].reverse();
		for (const item of items) {
			const { start, end, tween, callback } = item;
			if (!this.isActive || this._moves !== move) return;
			if (callback) {
				if (withCallbacks && ((forwards ? start > from && start <= to : start < from && start >= to) || fresh && start === from)) this._guard(() => callback(this));
			} else if (forwards) {
				if (start <= to && end >= from) this._seekInside(tween, to >= end ? 1e400 : (to - start) * item.scale, flags, increments);
			} else if (end >= to && start <= from && tween.isInitialized) this._seekInside(tween, to <= start ? -1 : (to - start) * item.scale, flags, increments);
		}
	}
	_seekInside(tween, to, flags, increments) {
		if (!(tween.isInitialized && (to === 1e400 ? tween.isComplete : to < 0 ? tween.fullPosition === 0 && !tween.isComplete : tween.fullPosition === to && !tween.isComplete)) || increments !== 0) tween._seek(to, flags, increments);
	}
	_accepts(tween) {
		if (!this._canSet("Adding a tween")) return false;
		if (tween !== this && tween.isActive && !tween._parent && !tween.isInitialized) return true;
		console.warn("tween: only a new tween can be added to a sequence.");
		return false;
	}
	/** How long a tween takes inside the sequence, with its delay and all loops. */
	_timeOf(tween) {
		tween._measure();
		if (tween.fullDuration === 1e400) {
			console.warn("tween: a tween inside a sequence cannot repeat forever. It plays once.");
			tween.setLoops(1);
		}
		return tween.delay + tween.fullDuration / scaleOf(tween);
	}
	_add(tween, time) {
		if (!this._accepts(tween)) return this;
		const end = time + this._timeOf(tween);
		if (!tween.isActive) return this;
		releaseTween(tween);
		tween._parent = this;
		this._lastStart = time;
		this._length = Math.max(this._length, end);
		this._insert({
			start: time + tween.delay,
			end,
			tween,
			scale: scaleOf(tween)
		});
		return this;
	}
	/** Keeps the items in the order they start in, and otherwise as they were added. */
	_insert(item) {
		const next = this._items.findIndex(({ start }) => start > item.start);
		this._items.splice(next < 0 ? this._items.length : next, 0, item);
		this._length = Math.max(this._length, item.end);
		if (item.callback) this._lastStart = item.start;
	}
	_shift(seconds) {
		for (const item of this._items) {
			item.start += seconds;
			item.end += seconds;
		}
		this._lastStart += seconds;
		this._length += seconds;
	}
};
/** The speed of a tween inside a sequence is that when it was added. */
function scaleOf(tween) {
	return tween.timeScale > 0 ? tween.timeScale : 1;
}
// src/api.ts
function property(target, key, end, duration) {
	const object = target;
	const set = (value) => {
		const current = object[key];
		if (typeof value !== "object") object[key] = value;
		else if (Object.hasOwn(target, key) && current?.copy) current.copy(value);
		else object[key] = valueType(value).copy(value);
	};
	return animate(target, {
		get: () => object[key],
		set
	}, end, duration);
}
function find(filter) {
	return activeTweens().filter((tween) => tween.id === filter || tween.target === filter);
}
/** Does something with each tween that matches, and returns how many those are. */
function each(tweens, run) {
	tweens.forEach(run);
	return tweens.length;
}
/** Creates tweens of any value, and controls all tweens. */
const tween = {
	/** What new tweens start with, and what applies to all tweens. */
	settings,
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
	to(get, set, end, duration) {
		return animate(void 0, {
			get,
			set
		}, end, duration);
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
	property,
	/**
	* Goes from one value to another without animating anything itself.
	* @param from Where to start.
	* @param to Where to go.
	* @param duration Seconds.
	* @param onValue Gets the value each frame. Copy a vector or color to keep it.
	* @example
	* tween.virtual(0, 100, 2, (value) => console.log(value));
	*/
	virtual(from, to, duration, onValue) {
		return animate(void 0, {
			get: () => from,
			set: onValue
		}, to, duration);
	},
	/** Creates an empty {@link Sequence}, which plays tweens one after another or together. */
	sequence() {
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
	delayedCall(seconds, callback, independent = false) {
		return new Sequence().appendInterval(seconds).appendCallback(() => callback()).setUpdate(independent);
	},
	/** Swings any `Vec3` in a direction and back, like a spring. See `doPunchPosition`. */
	punch(get, set, amount, duration, vibrato = 10, elasticity = 1) {
		return punch({
			get,
			set
		}, amount, duration, vibrato, elasticity);
	},
	/** Shakes any `Vec3`. See `doShakePosition`. */
	shake(get, set, duration, strength = 1, vibrato = 10, randomness = 90, fadeOut = true, mode) {
		return shake({
			get,
			set
		}, duration, strength, vibrato, randomness, fadeOut, mode);
	},
	/**
	* A value between two others, along an ease, without a tween.
	* @param share How far, from 0 to 1.
	* @example
	* const height = tween.evaluate(0, 10, 0.5, Ease.OutBounce);
	*/
	evaluate(from, to, share, ease = settings.ease, overshoot = settings.overshoot, period = settings.period) {
		const type = valueType(to);
		const start = type.copy(from);
		const change = type.difference(start, to);
		return type.blend(start, change, resolveEase(ease)(share, overshoot, period), type.copy(to));
	},
	/** All tweens with an id, or that belong to an object. Not those inside a sequence. */
	find,
	/** All tweens, playing or paused. Not those inside a sequence. */
	all() {
		return activeTweens();
	},
	/** Whether a tween with an id, or of an object, is playing. */
	isTweening(filter) {
		return find(filter).some((item) => item.isPlaying);
	},
	/**
	* Kills the tweens with an id, or of an object.
	* @param complete Whether they go to their end first.
	* @example
	* tween.kill('intro');
	* tween.kill(this.entity);
	*/
	kill(filter, complete = false) {
		return each(find(filter), (item) => item.kill(complete));
	},
	/** Kills all tweens. `except` is a list of ids and objects whose tweens stay. */
	killAll(complete = false, except = []) {
		const kept = new Set(except.flatMap(find));
		return each(activeTweens().filter((item) => !kept.has(item)), (item) => item.kill(complete));
	},
	/** Takes the tweens with an id, or of an object, to their end. */
	complete(filter, withCallbacks = false) {
		return each(find(filter), (item) => item.complete(withCallbacks));
	},
	/** Takes all tweens to their end. */
	completeAll(withCallbacks = false) {
		return each(activeTweens(), (item) => item.complete(withCallbacks));
	},
	/** Pauses the tweens with an id, or of an object. */
	pause(filter) {
		return each(find(filter), (item) => item.pause());
	},
	/** Pauses all tweens. */
	pauseAll() {
		return each(activeTweens(), (item) => item.pause());
	},
	/** Plays the tweens with an id, or of an object. */
	play(filter) {
		return each(find(filter), (item) => item.play());
	},
	/** Plays all tweens. */
	playAll() {
		return each(activeTweens(), (item) => item.play());
	},
	/** Pauses the tweens with an id, or of an object, that play, and plays the others. */
	togglePause(filter) {
		return each(find(filter), (item) => item.togglePause());
	},
	/** Pauses all tweens that play, and plays the others. */
	togglePauseAll() {
		return each(activeTweens(), (item) => item.togglePause());
	},
	/** Plays the tweens with an id, or of an object, towards their end. */
	playForward(filter) {
		return each(find(filter), (item) => item.playForward());
	},
	/** Plays the tweens with an id, or of an object, towards their start. */
	playBackwards(filter) {
		return each(find(filter), (item) => item.playBackwards());
	},
	/** Turns the tweens with an id, or of an object, around. */
	flip(filter) {
		return each(find(filter), (item) => item.flip());
	},
	/** Plays the tweens with an id, or of an object, from the start. */
	restart(filter, includeDelay = true) {
		return each(find(filter), (item) => item.restart(includeDelay));
	},
	/** Plays all tweens from the start. */
	restartAll(includeDelay = true) {
		return each(activeTweens(), (item) => item.restart(includeDelay));
	},
	/** Takes the tweens with an id, or of an object, back to their start, and pauses them. */
	rewind(filter, includeDelay = true) {
		return each(find(filter), (item) => item.rewind(includeDelay));
	},
	/** Takes all tweens back to their start, and pauses them. */
	rewindAll(includeDelay = true) {
		return each(activeTweens(), (item) => item.rewind(includeDelay));
	},
	/** Plays the tweens with an id, or of an object, back to their start. */
	smoothRewind(filter) {
		return each(find(filter), (item) => item.smoothRewind());
	},
	/** Takes the tweens with an id, or of an object, to a time in seconds. */
	goto(filter, seconds, andPlay = false) {
		return each(find(filter), (item) => item.goto(seconds, andPlay));
	},
	/**
	* Moves the tweens with `UpdateType.Manual`.
	* @param seconds How much time passes.
	* @param unscaledSeconds The same for tweens that ignore the `timeScale` of the app.
	*/
	manualUpdate(seconds, unscaledSeconds = seconds) {
		updateTweens(UpdateType.Manual, seconds, unscaledSeconds);
	}
};
// src/shortcuts/control.ts
const controls = {
	doKill(complete) {
		return tween.kill(this, complete);
	},
	doComplete(withCallbacks) {
		return tween.complete(this, withCallbacks);
	},
	doPause() {
		return tween.pause(this);
	},
	doPlay() {
		return tween.play(this);
	},
	doPlayForward() {
		return tween.playForward(this);
	},
	doPlayBackwards() {
		return tween.playBackwards(this);
	},
	doTogglePause() {
		return tween.togglePause(this);
	},
	doFlip() {
		return tween.flip(this);
	},
	doRestart(includeDelay) {
		return tween.restart(this, includeDelay);
	},
	doRewind(includeDelay) {
		return tween.rewind(this, includeDelay);
	},
	doSmoothRewind() {
		return tween.smoothRewind(this);
	},
	doGoto(seconds, andPlay) {
		return tween.goto(this, seconds, andPlay);
	}
};
for (const type of [
	GraphNode,
	Component,
	Material,
	MeshInstance,
	SoundSlot,
	SoundInstance,
	AnimComponentLayer,
	AppBase
]) install(type.prototype, controls);
export { AutoPlay, Ease, LinkBehaviour, LoopType, PathType, RotateMode, ScrambleMode, ShakeRandomness, UpdateType, steps, tween };
