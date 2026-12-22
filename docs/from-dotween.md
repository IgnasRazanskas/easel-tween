# Coming from DOTween

Names are the same where they can be, in the way JavaScript writes them: `DOMove` is `doMove`,
`SetEase` is `setEase`, `Ease.OutBack` is `Ease.OutBack`.

| DOTween                                               | Here                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------- |
| `transform.DOMove(v, 1)`                              | `entity.doMove(v, 1)`                                                     |
| `DOTween.To(() => x, v => x = v, 5, 1)`               | `tween.to(() => x, (v) => (x = v), 5, 1)`, or `tween.property(…)`         |
| `DOTween.Sequence()`                                  | `tween.sequence()`                                                        |
| `DOVirtual.Float`, `Vector3`, `Color`                 | `tween.virtual`                                                           |
| `DOVirtual.DelayedCall`                               | `tween.delayedCall`                                                       |
| `DOVirtual.EasedValue`                                | `tween.evaluate`                                                          |
| `DOTween.Kill(id)`, `KillAll()`…                      | `tween.kill(id)`, `tween.killAll()`…                                      |
| `DOTween.defaultEaseType`, `useSafeMode`…             | `tween.settings.ease`, `tween.settings.safeMode`…                         |
| `tween.IsPlaying()`, `Duration()`…                    | `isPlaying`, `duration`… without `()`                                     |
| `Duration(true)`, `ElapsedPercentage()`               | `fullDuration`, `fullProgress`                                            |
| `From(true)` (relative)                               | `from({ relative: true })`                                                |
| `DOMove(v, 1, snapping: true)`                        | `doMove(v, 1).setSnapping()`                                              |
| `ChangeEndValue(v, 1, true)`                          | `changeEndValue(v, { duration: 1, fromCurrent: true })`                   |
| `AsyncWaitForCompletion()`, `yield return`            | `await t.waitForCompletion()`                                             |
| `SetLink(gameObject)`                                 | `setLink(entity)`. Tweens of entities and components have it already      |
| `EaseFactory.StopMotion`                              | `steps`                                                                   |
| `camera.DOFieldOfView`, `DOOrthoSize`                 | `camera.doFov`, `camera.doOrthoHeight`                                    |
| `light.DOShadowStrength`                              | `light.doShadowIntensity`                                                 |
| `CanvasGroup.DOFade`                                  | None. Fade each element                                                   |
| `RectTransform.DOAnchorPos`, `DOSizeDelta`, `DOPivot` | `element.doAnchorPos`, `doSize`, `doPivot`                                |
| `ScrollRect.DONormalizedPos`                          | `scrollview.doScroll`. 0 is the top                                       |
| `material.DOFloat("_X", 1, 1)`                        | `material.doFloat('uX', 1, 1)`, or on a mesh instance for one object only |
| `audioSource.DOFade`                                  | `sound.doFade`                                                            |
| `rigidbody.DOMove`                                    | `entity.doMove(…).setUpdate(UpdateType.Fixed)` on a kinematic body        |
| `Time.timeScale` with `DOTween.To`                    | `app.doTimeScale`                                                         |
| DOTween Pro's **DOTween Animation** component         | [Tween Animation](tween-animation.md)                                     |
| `DOTween.Init`, `SetCapacity`, `SetRecyclable`        | Not needed                                                                |
| `DOTween.ToAlpha`, `ToAxis`, `ToArray`                | Not there. Use `doFade`, `doMoveX` or a sequence                          |

## What is different

- Tweens of an entity or component are killed with the entity. No `SetLink` is needed.
- `doJump`, `doPath`, punches and shakes are a `Motion`: they have eases, loops and callbacks, but no
  `from`, `setRelative` or `changeEndValue`. `doJump` is one tween, not a sequence.
- `doColor` leaves the opacity alone, since PlayCanvas keeps it apart. Only the camera's background
  and the outline of a text include it.
- The front of an object is -Z in PlayCanvas, so that is what `doLookAt` and paths turn to the target.
- `setLoops`, `setDelay`, `setRelative` and the like do nothing after the start, as in DOTween, but
  write a warning to the console.
- A sequence inside a sequence, or any tween in one, plays at the `timeScale` it had when it was added.
- `kill` on a tween inside a sequence takes it out. The sequence keeps its length.
