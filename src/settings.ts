import { Ease, type EaseInput } from './ease';
import { AutoPlay, LoopType, UpdateType } from './types';

/** What new tweens start with, and what applies to all tweens. Change it through `tween.settings`. */
export interface TweenSettings {
  /** Speed of all tweens: `0.5` is half as fast. On top of the `timeScale` of the app. */
  timeScale: number;
  /** Speed of the tweens that ignore the app's `timeScale`, on top of the one above. */
  unscaledTimeScale: number;
  /**
   * Whether an error in a tween is written to the console, so that others go on. A tween whose
   * value cannot be read or set is killed. Without it, the error is thrown.
   */
  safeMode: boolean;
  /** Which new tweens play by themselves. */
  autoPlay: AutoPlay;
  /** Whether new tweens are killed when they complete. */
  autoKill: boolean;
  /** The ease of new tweens. Sequences are always linear. */
  ease: EaseInput;
  /** The overshoot or amplitude of new tweens. */
  overshoot: number;
  /** The period of new tweens. 0 gives the usual one. */
  period: number;
  /** How new tweens repeat. */
  loopType: LoopType;
  /** When in a frame new tweens move. */
  updateType: UpdateType;
  /** Whether new tweens ignore the `timeScale` of the app. */
  independentUpdate: boolean;
}

export const settings: TweenSettings = {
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
  independentUpdate: false,
};
