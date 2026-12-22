# Tween Animation

A component that plays tweens without code. Select an object, and choose **Add Component ▸ Tween
Animation** in the Inspector. Add steps under **Steps**. It runs in Play and in the game; the Scene
view does not preview it.

## Fields

| Field                   | Default | Meaning                                                              |
| ----------------------- | ------- | -------------------------------------------------------------------- |
| **Steps**               | None    | What happens. See below                                              |
| **Auto Play**           | On      | Plays when the object is there. Otherwise a script calls `play()`    |
| **Delay**               | 0       | Seconds before it begins                                             |
| **Loops**               | 1       | How many times it plays. -1 is forever                               |
| **Loop Type**           | Restart | Restart, Yoyo (back and forth) or Incremental (goes on from the end) |
| **Speed**               | 1       | 2 is twice as fast                                                   |
| **Update Type**         | Normal  | When in a frame it moves. Use Fixed for a kinematic Rigidbody        |
| **Ignore Time Scale**   | Off     | Goes on when the time scale of the app is 0                          |
| **Pause When Disabled** | On      | Pauses while the object or component is disabled                     |
| **Tween Id**            | Empty   | A name to control it by from code: `tween.play('intro')`             |

Each step has a **Kind**, and shows the fields that go with it. All have a **Duration** and a
**Delay** in seconds, and an **Order**: `After Previous` begins when everything before it is done,
`With Previous` begins together with the step before it.

| Kind (as saved)                                | Goes to                                                                                                |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `move`, `localMove`                            | **End**, a position in the world or relative to the parent                                             |
| `rotate`, `localRotate`                        | **End**, angles in degrees, the shortest way. With **Relative** they are added, so 360 is a whole turn |
| `scale`                                        | **End**, a scale                                                                                       |
| `jump`                                         | **End**, a position in the world, with **Power** (height) and **Jumps**                                |
| `lookAt`                                       | Turns the front (-Z) to the object in **Look At**                                                      |
| `path`                                         | Through the objects in **Points**, and back with **Closed**                                            |
| `color`                                        | **Color** of the UI element, sprite, light or materials of the mesh, the first it has                  |
| `fade`                                         | **Value**, the opacity of the UI element, sprite or materials of the mesh                              |
| `text`                                         | Types **Text** over that of the UI element                                                             |
| `volume`, `cameraFov`, `lightIntensity`        | **Value**, of its Sound, Camera or Light                                                               |
| `punchPosition`, `punchRotation`, `punchScale` | Swings by **End** and back                                                                             |
| `shakePosition`, `shakeRotation`, `shakeScale` | Shakes by up to **End** on each axis                                                                   |
| `wait`                                         | Nothing                                                                                                |

**Target** is another object to animate. Without it, that is the object of the component. **Ease**
is how the step speeds up and slows down, or turn on **Use Curve** and draw it. **Relative** adds the
end to the start. **From** goes from the end to where the object is now, for things that appear.

Color and fade steps give the object its own copy of its materials, so others that share them stay
as they are. An opaque material gets alpha blending when it fades.

## From a script

```js
this.entity.script.tweenAnimation.play();
this.entity.on('tween:complete', () => console.log('Done'));
```

| Method            | What it does                                                                       |
| ----------------- | ---------------------------------------------------------------------------------- |
| `play()`          | Plays, goes on after a pause, or plays again from the start if it was complete     |
| `restart()`       | Plays from the start                                                               |
| `playBackwards()` | Plays back to the start                                                            |
| `pause()`         | Stops where it is                                                                  |
| `rewind()`        | Goes to the start at once, and pauses                                              |
| `complete()`      | Goes to the end at once                                                            |
| `kill()`          | Forgets the tween. The next `play()` makes it again, from where the object is then |
| `build()`         | Returns the [sequence](reference.md#sequences) of all steps                        |

The entity fires `tween:start`, `tween:step` (at the end of each loop), `tween:complete` and
`tween:rewind`, each with the script.

An object has one Tween Animation. For several that play at different times, put them on empty child
objects and set the **Target** of the steps.

## In a scene file

Easel writes this itself. To write it by hand, put the component on an object. Fields of a step that
are left out have their default.

```json
{
  "type": "script:tweenAnimation",
  "enabled": true,
  "attributes": {
    "loops": -1,
    "loopType": "Yoyo",
    "steps": [
      {
        "kind": "localMove",
        "end": [0, 2, 0],
        "relative": true,
        "duration": 1,
        "ease": "InOutSine"
      },
      { "kind": "scale", "order": "with", "end": [1.2, 1.2, 1.2], "duration": 1 }
    ]
  }
}
```

**Kind** is saved as in the table above, **Order** as `after` or `with`, and eases, loop types and
update types by their [names](reference.md#eases). **Target**, **Look At** and **Points** are ids of
objects. The `scripts` of the file need the types:

```json
{
  "tweenAnimation": {
    "attributes": {
      "steps": {
        "type": "json",
        "array": true,
        "schema": [
          { "name": "kind", "default": "move", "type": "string" },
          { "name": "order", "default": "after", "type": "string" },
          { "name": "target", "default": null, "type": "entity" },
          { "name": "end", "default": [0, 0, 0], "type": "vec3" },
          { "name": "color", "default": [1, 1, 1, 1], "type": "rgba" },
          { "name": "value", "default": 0, "type": "number" },
          { "name": "text", "default": "", "type": "string" },
          { "name": "lookAt", "default": null, "type": "entity" },
          { "name": "points", "default": [], "type": "entity", "array": true },
          { "name": "closed", "default": false, "type": "boolean" },
          { "name": "power", "default": 1, "type": "number" },
          { "name": "jumps", "default": 1, "type": "number" },
          { "name": "duration", "default": 1, "type": "number" },
          { "name": "delay", "default": 0, "type": "number" },
          { "name": "ease", "default": "OutQuad", "type": "string" },
          { "name": "useCurve", "default": false, "type": "boolean" },
          { "name": "curve", "default": { "type": 1, "keys": [0, 0, 1, 1] }, "type": "curve" },
          { "name": "relative", "default": false, "type": "boolean" },
          { "name": "from", "default": false, "type": "boolean" }
        ]
      },
      "autoPlay": { "type": "boolean" },
      "delay": { "type": "number" },
      "loops": { "type": "number" },
      "loopType": { "type": "string" },
      "speed": { "type": "number" },
      "updateType": { "type": "string" },
      "ignoreTimeScale": { "type": "boolean" },
      "pauseWhenDisabled": { "type": "boolean" },
      "tweenId": { "type": "string" }
    }
  }
}
```
