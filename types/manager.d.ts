import type { Tween } from './tween';
import { UpdateType } from './types';
export declare function addTween(tween: Tween): void;
/** A sequence updates the tweens inside of it. */
export declare function releaseTween(tween: Tween): void;
export declare function activeTweens(): Tween[];
export declare function updateTweens(type: UpdateType, time: number, unscaledTime: number): void;
/** Follows the running app. Called for each new tween, since there is no app before the game starts. */
export declare function attach(): void;
