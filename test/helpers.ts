import { updateTweens } from '../src/manager';
import { UpdateType } from '../src/types';

/** Lets time pass in frames of 1/64 second, which adds up exactly. */
export function wait(seconds: number, type: UpdateType = UpdateType.Normal): void {
  for (let i = 0; i < Math.round(seconds * 64); i++) updateTweens(type, 1 / 64, 1 / 64);
}
