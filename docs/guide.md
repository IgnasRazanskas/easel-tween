# Guide

The examples are the inside of a method of a script, such as `initialize()`, with these imports as
needed:

```js no-check
import { Color, Script, Vec2, Vec3 } from 'playcanvas';
import { Ease, LoopType, RotateMode, tween, UpdateType } from 'tween';
```

## The first tween

```js
this.entity.doMove(new Vec3(0, 5, 0), 2);
```

This moves the entity from where it is to `(0, 5, 0)` in 2 seconds. It begins by itself on the next
frame, and is forgotten when it is done. You do not have to call it each frame: call it once.

Everything else is added behind it:

```js
this.entity
  .doMove(new Vec3(0, 5, 0), 2)
  .setEase(Ease.OutBounce)
  .setDelay(0.5)
  .onComplete(() => console.log('There'));
```

## What can be animated

Type `do` after an object to see what it has. All of these return a tween.

```js
this.entity.doLocalMoveX(3, 1);
this.entity.doRotate(new Vec3(0, 90, 0), 1);
this.entity.doScale(2, 0.5);
this.entity.camera?.doFov(30, 0.5);
this.entity.light?.doIntensity(0, 1);
this.entity.element?.doFade(0, 0.3);
this.entity.element?.doText('Welcome back', 1.5).from('');
this.entity.sound?.doFade(0, 2);
this.app.doTimeScale(0.2, 0.3);
```

For your own values, name the property, or give a function that reads the value and one that writes
it:

```js
const stats = { health: 100 };
tween.property(stats, 'health', 50, 1);
tween.to(
  () => stats.health,
  (value) => (stats.health = value),
  0,
  1,
);
tween.virtual(0, 10, 1, (value) => console.log(value)); // from 0 to 10, for whatever you like
```

Values are numbers, texts, `Vec2`, `Vec3`, `Vec4`, `Quat` and `Color`. A vector or color that a
function gets is used again on the next frame, so copy it if you keep it.

## Start and end

The number you give is where the value goes. Where it starts is read when the tween begins to move,
after its delay.

```js
this.entity.doMoveX(3, 1); // to 3
this.entity.doMoveX(3, 1).setRelative(); // by 3
this.entity.doMoveX(3, 1).from(); // from 3 to where it is now
this.entity.doMoveX(3, 1).from(-3); // from -3 to 3
this.entity.doMoveX(3, 2).setSpeedBased(); // to 3, at 2 units per second
```

`from` takes the object to its start at once, even if there is a delay, so that it does not show in
the wrong place first. `from({ immediate: false })` waits.

## Eases

An ease is how the tween speeds up and slows down. The usual one is `Ease.OutQuad`, which slows down
at the end. [easings.net](https://easings.net) shows what they look like.

```js
this.entity.doScale(1.2, 0.3).setEase(Ease.OutBack); // a little too far, then back
this.entity.doScale(1.2, 0.3).setEase(Ease.OutBack, 4); // much too far
this.entity.doMoveY(0, 1).setEase((time) => time * time); // your own
```

A curve attribute can be the ease, so it can be drawn in the Inspector:
`this.entity.doMoveY(0, 1).setEase(this.curve)`.

## Loops

```js
this.entity.doMoveY(2, 1).setLoops(-1, LoopType.Yoyo); // up and down forever
this.entity.doMoveX(1, 1).setRelative().setLoops(5, LoopType.Incremental); // 5 steps of 1

// Spin forever
this.entity
  .doRotate(new Vec3(0, 360, 0), 2, RotateMode.LocalAxisAdd)
  .setEase(Ease.Linear)
  .setLoops(-1);
```

`doRotate` takes the shortest way, so it never turns more than 180 degrees. Use
`RotateMode.LocalAxisAdd` or `RotateMode.FastBeyond360` for more.

## Sequences

A sequence plays tweens after each other, and is a tween itself.

```js
tween
  .sequence()
  .append(this.entity.doMoveY(2, 0.5)) // first
  .join(this.entity.doScale(1.5, 0.5)) // together with it
  .appendInterval(1) // wait
  .appendCallback(() => console.log('Going down'))
  .append(this.entity.doMoveY(0, 0.5))
  .insert(0.2, this.entity.doRotate(new Vec3(0, 180, 0), 1)) // at 0.2 seconds
  .setLoops(2);
```

- Build it at once. Nothing can be added after it started.
- Control the sequence, not what is inside of it: `pause`, `kill` and so on do nothing on a tween
  inside, except that `kill` takes it out. `entity.doKill()` does not find it either.
- A tween inside cannot repeat forever. The sequence itself can.
- Sequences can be inside sequences.

## Control

Keep the tween to control it.

```js
const door = this.entity.doLocalMoveX(2, 1).setAutoKill(false).pause();
door.play();
door.playBackwards(); // close it again, from wherever it is
door.restart();
door.goto(0.5);
door.complete();
door.kill();
```

A tween is killed when it completes, and cannot be used anymore. `setAutoKill(false)` keeps it, for
example to play it backwards later. Kill it yourself then, or let it end with its entity.

Control several at once by the object they belong to, or by an id:

```js
this.entity.doKill(); // the tweens of this entity
this.entity.element?.doKill(); // those of its element
this.entity.doMoveX(1, 1).setId('intro');
tween.pause('intro');
tween.killAll();
```

Starting a tween does not stop others of the same value; the newest wins on each frame, and the
older one shows again if it lasts longer. If a button can be pressed again before the tween is done,
begin with `doKill()`:

```js
this.entity.doKill();
this.entity.doScale(1, 0.2).from(1.3);
```

## Waiting

```js no-check
async open() {
  await this.entity.doLocalMoveY(3, 1).waitForCompletion();
  console.log('Open');
}
```

The promise is also done if the tween is killed, for example because the entity is destroyed. Check
`isComplete` if that matters. Do not `await` the tween itself: it is not a promise, so that would not
wait.

To call something later without a tween, use
`tween.delayedCall(2, () => this.spawn()).setLink(this.entity)`.

## The life of an entity

The tweens of an entity and its components are killed when it is destroyed. For other tweens, say
which entity they end with:

```js
const score = { value: 0 };
tween.property(score, 'value', 100, 2).setLink(this.entity);
```

Tweens go on while the entity is disabled. To pause them, use a link too:
`.setLink(this.entity, LinkBehaviour.PauseOnDisablePlayOnEnable)`.

## Time

Tweens follow `app.timeScale`, so they stop when it is 0. For a pause menu, use
`.setUpdate(true)` to have a tween ignore it.

```js
this.app.timeScale = 0;
this.entity.element?.doFade(1, 0.3).setUpdate(true);
```

Tweens move after the `update` of all scripts. A camera that follows something is smoother with
`.setUpdate(UpdateType.Late)`, after `postUpdate`.

## Physics

Tween the entity of a **kinematic** Rigidbody, on the steps of the physics:

```js
this.entity.doMoveX(5, 2).setUpdate(UpdateType.Fixed).setLoops(-1, LoopType.Yoyo);
```

A dynamic body is moved by the physics, which a tween would fight with. `Fixed` tweens stop with
`app.timeScale`, also with `setUpdate(UpdateType.Fixed, true)`.

## UI

Position and scale are on the entity, everything else on its element. `doAnchorPos` is the position
from the anchor.

```js
const { element } = this.entity;
element?.doAnchorPos(new Vec2(0, 0), 0.4).from(new Vec2(-300, 0)).setEase(Ease.OutCubic);
element?.doColor(new Color(1, 0.8, 0.2), 0.2);
element?.doCounter(0, 12345, 1); // 12,345
element?.doText('ACCESS GRANTED', 1, { scramble: 'Uppercase' }).from('');
this.entity.doPunchScale(0.2, 0.3); // when it is clicked
```

`doFade` does not fade the children. Fade them too, for example with `join` in a sequence. A layout
group places its children itself, so their position cannot be animated.

## Materials

Objects share materials. A tween of a material changes all objects that use it, so give the object
its own copy first if that is not what you want:

```js
const mesh = this.entity.render?.meshInstances[0];
if (mesh?.material) {
  const material = /** @type {import('playcanvas').StandardMaterial} */ (mesh.material.clone());
  mesh.material = material;
  material.doColor(new Color(1, 0, 0), 0.5);
}
```

`doFade` only shows on a material with **Blending** other than Opaque.

## Shaking the camera

```js
this.entity.camera?.doShakePosition(0.4, 0.3, 20);
```

This is for the camera of the entity. It moves the entity, so if a script moves the camera each
frame, put the camera in a child entity and shake that.
