# Reference

- [Methods of objects](#methods-of-objects)
- [`tween`](#tween)
- [Tweens](#tweens): settings, callbacks, control, waiting and state
- [Tweeners](#tweeners), [motions](#motions), [paths](#paths) and [sequences](#sequences)
- [Eases](#eases)
- [Other names](#other-names)

Durations and delays are in seconds, angles in degrees. A `?` marks what can be left out, with its
default behind `=`.

## Methods of objects

Importing the package adds these to the classes of PlayCanvas. They return a
[tweener](#tweeners) unless it says otherwise. Those of entities and components end with their entity.

### Entities (`GraphNode`)

| Method                                                                                              | What it does                                                                                                                   |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `doMove(end, duration)`                                                                             | Moves to a position in the world                                                                                               |
| `doMoveX`, `doMoveY`, `doMoveZ` `(end, duration)`                                                   | One axis, a number. The others are free for other tweens                                                                       |
| `doLocalMove(end, duration)`, `doLocalMoveX`, `…Y`, `…Z`                                            | The same relative to the parent                                                                                                |
| `doRotate(end, duration, mode? = RotateMode.Fast)`                                                  | Turns to angles in the world, a `Vec3`                                                                                         |
| `doLocalRotate(end, duration, mode?)`                                                               | The same relative to the parent                                                                                                |
| `doRotateQuaternion`, `doLocalRotateQuaternion` `(end, duration)`                                   | Turns to a `Quat`, the shortest way                                                                                            |
| `doLookAt(target, duration, ignore?, up? = Vec3.UP)`                                                | Turns the front (-Z) to a position or entity, where it is at the start. `ignore` is `'x'`, `'y'` or `'z'`; `'y'` stays upright |
| `doDynamicLookAt(target, duration, ignore?, up?)`                                                   | The same for a target that moves. A [motion](#motions)                                                                         |
| `doScale(end, duration)`                                                                            | Scales to a number for all axes, or a `Vec3`                                                                                   |
| `doScaleX`, `doScaleY`, `doScaleZ` `(end, duration)`                                                | One axis                                                                                                                       |
| `doJump(end, power, jumps, duration)`, `doLocalJump`                                                | Jumps to a position. `power` is the height of each jump. A motion                                                              |
| `doPath(points, duration, options?)`, `doLocalPath`                                                 | Moves along points. A [path](#paths)                                                                                           |
| `doPunchPosition(amount, duration, vibrato? = 10, elasticity? = 1)`                                 | Swings in a direction and back, like a spring. A motion                                                                        |
| `doPunchRotation`, `doPunchScale`                                                                   | The same for angles and the scale. The scale also takes a number                                                               |
| `doShakePosition(duration, strength? = 1, vibrato? = 10, randomness? = 90, fadeOut? = true, mode?)` | Shakes, and ends where it began. A motion                                                                                      |
| `doShakeRotation` (strength 90), `doShakeScale`                                                     | The same for angles and the scale                                                                                              |
| `doBlendableMoveBy`, `doBlendableLocalMoveBy` `(by, duration)`                                      | Moves by an amount. Several of them add up instead of replacing each other                                                     |
| `doBlendableRotateBy`, `doBlendableLocalRotateBy` `(by, duration)`                                  | Turns by angles, around the axes of the world or its own                                                                       |
| `doBlendableScaleBy(by, duration)`                                                                  | Adds to the scale                                                                                                              |

`vibrato` is how many swings there are per second. `elasticity`, from 0 to 1, is how far a punch
swings to the other side. `randomness`, from 0 to 180, is how much the direction of a shake varies.
`strength` is a number or a `Vec3`. Punches and shakes of the position are relative to the parent.

### Components

| On                    | Methods                                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `entity.camera`       | `doFov`, `doOrthoHeight`, `doNearClip`, `doFarClip`, `doRect`, `doColor` (background, with alpha), `doShakePosition(duration, strength? = 0.5, vibrato?, randomness?, fadeOut?)` in its own view |
| `entity.light`        | `doColor`, `doBlendableColor`, `doIntensity`, `doRange`, `doShadowIntensity`, `doInnerConeAngle`, `doOuterConeAngle`                                                                             |
| `entity.element`      | `doColor`, `doBlendableColor`, `doFade`, `doAnchorPos`, `doAnchorPosX`, `doAnchorPosY`, `doSize`, `doWidth`, `doHeight`, `doAnchor`, `doPivot`, `doMargin`                                       |
| `entity.element` text | `doText(end, duration, options?)`, `doCounter(from, to, duration, format?)`, `doFontSize`, `doOutlineColor`, `doOutlineThickness`                                                                |
| `entity.sprite`       | `doColor`, `doBlendableColor`, `doFade`, `doSize`                                                                                                                                                |
| `entity.sound`        | `doFade` (volume), `doPitch`. Also on a slot, `entity.sound.slot('music')`, and on what `play()` returns                                                                                         |
| `entity.anim`         | `doSpeed`, `doFloat(name, end, duration)` for a parameter of the graph                                                                                                                           |
| A layer of `anim`     | `doWeight`                                                                                                                                                                                       |
| `entity.scrollview`   | `doScroll` (a `Vec2`), `doScrollX`, `doScrollY`. 0 is the start, 1 the end                                                                                                                       |
| `entity.scrollbar`    | `doValue`                                                                                                                                                                                        |
| `entity.layoutgroup`  | `doSpacing`, `doPadding`                                                                                                                                                                         |

All take `(end, duration)` unless it says otherwise. `doColor` leaves the opacity alone; `doFade`
changes it.

Options of `doText`: `scramble` shows random characters where the text is not typed yet. It is
`'None'`, `'All'`, `'Uppercase'`, `'Lowercase'`, `'Numerals'` (`ScrambleMode`), or the characters to
pick from, such as `'01'`. `append: true` types after the current text instead of over it. `doText`
is linear. `format` of `doCounter` turns a number into text; without it, `12345.6` is `12,346`.

### Other objects

| On                                 | Methods                                                                                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `StandardMaterial`                 | `doColor` and `doBlendableColor` (diffuse), `doFade` (opacity), `doEmissive`, `doEmissiveIntensity`, `doGloss`, `doMetalness`, `doOffset` and `doTiling` (diffuse image) |
| Any material, and a `MeshInstance` | `doFloat(name, end, duration)` for a number of the shader, such as `'material_opacity'`. Starts at 0 if it was not set there; give the start with `from`                 |
| `this.app`                         | `doTimeScale(end, duration)`. Ignores the time scale itself                                                                                                              |

Tweens of materials and sounds slots do not end with an entity. Use `setLink` for that.

### Control through the object

All objects above also have these, for the tweens that were started on them:
`doKill(complete?)`, `doComplete(withCallbacks?)`, `doPause()`, `doPlay()`, `doPlayForward()`,
`doPlayBackwards()`, `doTogglePause()`, `doFlip()`, `doRestart(includeDelay?)`,
`doRewind(includeDelay?)`, `doSmoothRewind()` and `doGoto(seconds, andPlay?)`. They return how many
tweens there were. Tweens of components are on the component: `entity.element.doKill()`.

## `tween`

### Creating

| Method                                                                         | What it does                                   |
| ------------------------------------------------------------------------------ | ---------------------------------------------- |
| `property(target, key, end, duration)`                                         | Animates a property of an object               |
| `to(get, set, end, duration)`                                                  | Animates a value that functions read and write |
| `virtual(from, to, duration, onValue)`                                         | Calls a function with each value               |
| `sequence()`                                                                   | Creates an empty [sequence](#sequences)        |
| `delayedCall(seconds, callback, independent? = false)`                         | Calls a function later. Returns a sequence     |
| `punch(get, set, amount, duration, vibrato?, elasticity?)`                     | A punch of any `Vec3`                          |
| `shake(get, set, duration, strength?, vibrato?, randomness?, fadeOut?, mode?)` | A shake of any `Vec3`                          |
| `evaluate(from, to, share, ease?, overshoot?, period?)`                        | Returns a value between two others. No tween   |

### Finding and controlling

A filter is an id, or the object that the tweens belong to. Tweens inside a sequence are not found.

| For a filter                                                                                         | For all                                                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `find(filter)`                                                                                       | `all()`                                                 |
| `isTweening(filter)`                                                                                 |                                                         |
| `kill(filter, complete?)`                                                                            | `killAll(complete?, except?)`                           |
| `complete(filter, withCallbacks?)`                                                                   | `completeAll(withCallbacks?)`                           |
| `pause(filter)`, `play(filter)`, `togglePause(filter)`                                               | `pauseAll()`, `playAll()`, `togglePauseAll()`           |
| `restart(filter, includeDelay?)`, `rewind(filter, includeDelay?)`                                    | `restartAll(includeDelay?)`, `rewindAll(includeDelay?)` |
| `playForward`, `playBackwards`, `flip`, `smoothRewind` `(filter)`, `goto(filter, seconds, andPlay?)` |                                                         |

`except` is a list of filters whose tweens stay. `manualUpdate(seconds, unscaledSeconds?)` moves the
tweens with `UpdateType.Manual`.

### `tween.settings`

| Setting             | Default             | Meaning                                                                                                    |
| ------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `timeScale`         | `1`                 | Speed of all tweens                                                                                        |
| `unscaledTimeScale` | `1`                 | Speed of those that ignore the time scale of the app, on top of it                                         |
| `safeMode`          | `true`              | Writes errors to the console instead of throwing them. A tween whose value cannot be read or set is killed |
| `autoPlay`          | `AutoPlay.All`      | Which new tweens play by themselves: `All`, `None`, `Tweeners` or `Sequences`                              |
| `autoKill`          | `true`              | Whether new tweens are killed when they complete                                                           |
| `ease`              | `Ease.OutQuad`      | The ease of new tweens. Sequences are always linear                                                        |
| `overshoot`         | `1.70158`           | Overshoot or amplitude of new tweens                                                                       |
| `period`            | `0`                 | Period of new tweens. 0 is the usual one                                                                   |
| `loopType`          | `LoopType.Restart`  | How new tweens repeat                                                                                      |
| `updateType`        | `UpdateType.Normal` | When in a frame new tweens move                                                                            |
| `independentUpdate` | `false`             | Whether new tweens ignore the time scale of the app                                                        |

## Tweens

Everything here is on all tweens, and sequences too. Settings, callbacks and controls return the
tween, so they can be chained.

### Settings

| Method                           | What it does                                                                                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setDelay(seconds)` \*           | Waits before the start. Loops do not repeat it                                                                                                            |
| `setLoops(loops, type?)` \*      | How many times it plays. -1 is forever                                                                                                                    |
| `setAutoKill(autoKill? = true)`  | Whether it is killed when it completes                                                                                                                    |
| `setId(id)`                      | A text or number to find it by                                                                                                                            |
| `setTarget(object)`              | What it belongs to, to find it by                                                                                                                         |
| `setLink(entity, behaviour?)`    | Ends with an entity, and can react to it being disabled                                                                                                   |
| `setUpdate(type, independent?)`  | When in a frame it moves, and whether it ignores the time scale of the app                                                                                |
| `setUpdate(independent)`         | Only the second                                                                                                                                           |
| `setTimeScale(timeScale)`        | Its speed. Also the property `timeScale`                                                                                                                  |
| `setAs(tween)`, `setAs(options)` | Copies the settings above but the target and link. `options` has `id`, `delay`, `loops`, `loopType`, `autoKill`, `updateType`, `independent`, `timeScale` |

\* Only before it starts, and before it is added to a sequence. Later, it does nothing and writes a
warning to the console.

### Callbacks

Each gets the tween. A second one of the same kind replaces the first.

| Method           | When it is called                                                                     |
| ---------------- | ------------------------------------------------------------------------------------- |
| `onStart`        | Once, when it first starts, after its delay                                           |
| `onPlay`         | When it starts to play, and each time it goes on after a pause. Not inside a sequence |
| `onUpdate`       | Each time it moved                                                                    |
| `onStepComplete` | At the end of each loop                                                               |
| `onComplete`     | At the end of all loops                                                               |
| `onPause`        | When it is paused, and when it completes without being killed                         |
| `onRewind`       | When it is back at the start, by `rewind` or by playing backwards. Not by `restart`   |
| `onKill`         | When it is killed, for any reason                                                     |

### Control

These do nothing on a tween that was killed or is inside a sequence, except `kill`.

| Method                                       | What it does                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `play()`, `pause()`, `togglePause()`         | Plays in the direction it had, or stops where it is                                               |
| `playForward()`, `playBackwards()`, `flip()` | Changes the direction. The first two also play                                                    |
| `restart(includeDelay? = true, newDelay?)`   | Plays from the start                                                                              |
| `rewind(includeDelay? = true)`               | Goes to the start at once, and pauses                                                             |
| `smoothRewind()`                             | Plays back to the start, without repeating finished loops                                         |
| `complete(withCallbacks? = false)`           | Goes to the end at once. Not if it repeats forever. The option is for callbacks inside a sequence |
| `goto(seconds, andPlay? = false)`            | Goes to a time at once, counted with all loops but without the delay                              |
| `kill(complete? = false)`                    | Ends it for good. Returns nothing                                                                 |
| `forceInit()`                                | Reads the start now instead of after the delay                                                    |

### Waiting

All return a promise, which is also done when the tween is killed: `waitForCompletion()`,
`waitForKill()`, `waitForStart()`, `waitForRewind()`, `waitForElapsedLoops(loops)`,
`waitForPosition(seconds)`.

### State

`isActive` (not killed), `isPlaying`, `isComplete`, `isBackwards`, `isInitialized`, `duration` (one
loop), `fullDuration` (all loops), `position` and `progress` (in the loop, seconds and 0 to 1),
`fullPosition` and `fullProgress` (over all loops), `loops`, `completedLoops`, `delay`,
`elapsedDelay`, `id`, `target`, `timeScale`. The last three and `fullPosition` can be set.

## Tweeners

A tweener goes from a start to an end. It has all of the above, and:

| Method                                             | What it does                                                                                                                |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `setEase(ease, overshoot?, period?)`               | How it speeds up and slows down                                                                                             |
| `from(options?)` \*                                | From the end to the current value                                                                                           |
| `from(start, options?)` \*                         | From another start. Options: `immediate` (`true`) goes there at once, `relative` (`false`) adds to the current value        |
| `setRelative(relative? = true)` \*                 | Adds the end to the start. Call it before `from`                                                                            |
| `setSpeedBased(speedBased? = true)` \*             | The duration is a speed, in units, degrees or characters per second                                                         |
| `setSnapping(snapping? = true)`                    | Rounds to whole numbers                                                                                                     |
| `changeEndValue(end, { duration?, fromCurrent? })` | Another end. Begins again, from the old start or from the current value. Does not play if it was complete; call `restart()` |
| `changeStartValue(start, { duration? })`           | Another start. Begins again                                                                                                 |
| `changeValues(start, end, { duration? })`          | Both                                                                                                                        |

## Motions

Jumps, punches, shakes and `doDynamicLookAt` have the settings of all tweens and `setEase`, but no
`from`, `setRelative` and the like. They are linear unless you set an ease, except for
`doDynamicLookAt`.

## Paths

`doPath` and `doLocalPath` go through points from where the entity is, at an even speed. They are
linear unless you set an ease.

| Option       | Default               | Meaning                                                                                                  |
| ------------ | --------------------- | -------------------------------------------------------------------------------------------------------- |
| `type`       | `PathType.CatmullRom` | A smooth curve through the points, `Linear`, or `CubicBezier`                                            |
| `closed`     | `false`               | Goes back to the start after the last point                                                              |
| `relative`   | `false`               | The points are added to the position at the start                                                        |
| `lookAt`     |                       | `true` turns the front (-Z) to where it goes. An entity or a position in the world keeps it turned there |
| `up`         | `Vec3.UP`             | What is up for `lookAt`                                                                                  |
| `onWaypoint` |                       | Called with the index of each point it passes. 0 is the start                                            |

With `CubicBezier` the points come in threes: the point to go to, the control point of the point
before it, and the control point of the point itself.

A path also has `pathLength`, `getPoint(share)`, `getPoints(count? = 50)`, which are empty until it
starts or `forceInit()` is called, and `gotoWaypoint(index, andPlay? = false)`.

## Sequences

| Method                                                                                         | What it does                                              |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `append(tween)`                                                                                | Adds a tween at the end                                   |
| `join(tween)`                                                                                  | Starts together with the last thing that was added        |
| `insert(seconds, tween)`                                                                       | Starts at a time, over what is there                      |
| `prepend(tween)`                                                                               | Adds a tween at the start, and moves everything else back |
| `appendInterval(seconds)`, `prependInterval(…)`                                                | Adds a pause at the end or start                          |
| `appendCallback(fn)`, `joinCallback(fn)`, `prependCallback(fn)`, `insertCallback(seconds, fn)` | Calls a function at that time                             |

Callbacks are called in each loop, and also when the sequence plays backwards over them. `goto` and
`complete()` skip them, but `complete(true)` does not. The delay of a tween inside is part of the
sequence, and its start is read when it is its turn.

## Eases

| Family                            | `In…` `Out…` `InOut…`                                            | Parameters                                                                                                     |
| --------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Linear`                          | Only `Ease.Linear`                                               |                                                                                                                |
| `Sine`                            | Very gentle                                                      |                                                                                                                |
| `Quad`, `Cubic`, `Quart`, `Quint` | From gentle to strong                                            |                                                                                                                |
| `Expo`                            | Very strong                                                      |                                                                                                                |
| `Circ`                            | A quarter circle                                                 |                                                                                                                |
| `Back`                            | Goes too far                                                     | `overshoot`, 1.70158                                                                                           |
| `Elastic`                         | Swings like a spring                                             | Amplitude (at least 1), 1.70158, and period, 0.3                                                               |
| `Bounce`                          | Bounces like a ball                                              |                                                                                                                |
| `Flash`                           | Back and forth between start and end. There is also `Ease.Flash` | Number of flashes, 2, and how much they weaken towards the end (above 0) or begin weak (below 0), from -1 to 1 |

`setEase` also takes a PlayCanvas `Curve` and a function that gets the share of the time and returns
the share of the way. `steps(count, ease?)` makes one that moves in visible steps:
`setEase(steps(8, Ease.Linear))`.

## Other names

Their values are the names themselves, so `'Yoyo'` is the same as `LoopType.Yoyo`.

| Name              | Values                                                                                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LoopType`        | `Restart`, `Yoyo` (back and forth), `Incremental` (goes on from the end)                                                                                                                                              |
| `UpdateType`      | `Normal` (after `update` of the scripts), `Late` (after `postUpdate`), `Fixed` (on each `physics:step`), `Manual`                                                                                                     |
| `RotateMode`      | `Fast` (shortest way), `FastBeyond360`, `WorldAxisAdd`, `LocalAxisAdd` (add the angles)                                                                                                                               |
| `LinkBehaviour`   | `KillOnDestroy`, `KillOnDisable`, `CompleteOnDisable`, `RewindOnDisable`, `PauseOnDisable`, `PauseOnDisablePlayOnEnable`, `PauseOnDisableRestartOnEnable`, `PlayOnEnable`, `RestartOnEnable`. All end with the entity |
| `PathType`        | `Linear`, `CatmullRom`, `CubicBezier`                                                                                                                                                                                 |
| `ShakeRandomness` | `Full`, `Harmonic` (softer)                                                                                                                                                                                           |
| `ScrambleMode`    | `None`, `All`, `Uppercase`, `Lowercase`, `Numerals`                                                                                                                                                                   |
| `AutoPlay`        | `All`, `None`, `Tweeners`, `Sequences`                                                                                                                                                                                |

For TypeScript there are also the types `Tween`, `Tweener`, `Motion`, `PathMotion`, `Sequence`,
`EaseInput`, `EaseFunction`, `Tweenable`, `TweenOptions`, `TweenSettings`, `PathOptions`,
`TextOptions` and `FromOptions`.
