/**
 * Tweens for PlayCanvas and Easel, after DOTween for Unity.
 *
 * Importing this package adds methods that begin with `do` to entities, components, materials and
 * sounds, such as `this.entity.doMove(…)`. {@link tween} animates anything else.
 *
 * @module tween
 */
import './shortcuts/transform';
import './shortcuts/components';
import './shortcuts/control';

export { tween, type TweenableKey, type TweenFilter } from './api';
export { Ease, type EaseFunction, type EaseInput, steps } from './ease';
export {
  AutoPlay,
  LinkBehaviour,
  LoopType,
  PathType,
  RotateMode,
  ScrambleMode,
  ShakeRandomness,
  UpdateType,
} from './types';
export type { PathMotion, PathOptions } from './motion';
export type { Sequence } from './sequence';
export type { TweenSettings } from './settings';
export type { TextOptions } from './shortcuts/components';
export type { LookAxis, LookTarget } from './shortcuts/transform';
export type { Tween, TweenCallback, TweenOptions } from './tween';
export type { EasedTween, FromOptions, Motion, Tweener } from './tweener';
export type { Tweenable } from './values';
