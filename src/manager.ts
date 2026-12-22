import { AppBase, type EventHandle } from 'playcanvas';
import { settings } from './settings';
import type { Tween } from './tween';
import { UpdateType } from './types';

/** All tweens that are not in a sequence, oldest first. Killed ones are taken out on an update. */
let tweens: Tween[] = [];
let updating = 0;
let app: AppBase | undefined;
let handles: EventHandle[] = [];
/** Seconds since the last frame, whatever the time scale of the app. */
let realTime = 0;

export function addTween(tween: Tween): void {
  attach();
  tweens.push(tween);
}

/** A sequence updates the tweens inside of it. */
export function releaseTween(tween: Tween): void {
  tweens = tweens.filter((other) => other !== tween);
}

export function activeTweens(): Tween[] {
  return tweens.filter((tween) => tween.isActive);
}

export function updateTweens(type: UpdateType, time: number, unscaledTime: number): void {
  // Tweens made by a callback begin on the next update. The list can be replaced meanwhile.
  const list = tweens;
  const count = list.length;
  updating++;
  try {
    for (let i = 0; i < count; i++) {
      const tween = list[i]!;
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
export function attach(): void {
  const current = AppBase.getApplication();
  if (!current || current === app) return;
  detach();
  app = current;
  handles = [
    current.on('frameupdate', (milliseconds: number) => {
      // The engine limits its own steps too, so nothing jumps after the tab was in the background.
      realTime = Math.min(Math.max(milliseconds / 1000, 0), current.maxDeltaTime);
    }),
    current.systems.on('update', (dt: number) => updateTweens(UpdateType.Normal, dt, realTime)),
    current.systems.on('postUpdate', (dt: number) => updateTweens(UpdateType.Late, dt, realTime)),
    current.on('physics:step', (dt: number) => updateTweens(UpdateType.Fixed, dt, dt)),
    current.once('destroy', () => {
      for (const tween of activeTweens()) tween.kill();
      detach();
    }),
  ];
}

function detach(): void {
  for (const handle of handles) handle.off();
  handles = [];
  app = undefined;
  realTime = 0;
}
