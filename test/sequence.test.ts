import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Ease, LoopType, tween } from '../src';
import { wait } from './helpers';

const box = { a: 0, b: 0 };
const to = (key: 'a' | 'b', end: number, duration = 1) =>
  tween.property(box, key, end, duration).setEase(Ease.Linear);

beforeEach(() => void Object.assign(box, { a: 0, b: 0 }));
afterEach(() => {
  tween.killAll();
  vi.restoreAllMocks();
});

it('plays one after another, together, and at a time', () => {
  const s = tween
    .sequence()
    .append(to('a', 10))
    .appendInterval(0.5)
    .append(to('a', 20))
    .join(to('b', 10, 0.5))
    .insert(0.25, to('b', 4, 0.25));
  expect(s.duration).toBe(2.5);
  expect(tween.all()).toEqual([s]);
  wait(0.5);
  expect(box).toEqual({ a: 5, b: 4 });
  wait(0.75);
  expect(box).toEqual({ a: 10, b: 4 });
  wait(0.5);
  expect(box.a).toBeCloseTo(12.5);
  expect(box.b).toBeCloseTo(7);
  wait(0.75);
  expect(box).toEqual({ a: 20, b: 10 });
  expect(s.isActive).toBe(false);
});

it('puts things before what is there, and counts delays', () => {
  const calls: number[] = [];
  const s = tween
    .sequence()
    .append(to('a', 10).setDelay(0.5))
    .prepend(to('b', 10))
    .prependInterval(1)
    .insertCallback(1, () => calls.push(1))
    .appendCallback(() => calls.push(3.5));
  expect(s.duration).toBe(3.5);
  wait(1.5);
  expect(box).toEqual({ a: 0, b: 5 });
  wait(1.5);
  expect(box).toEqual({ a: 5, b: 10 });
  wait(0.5);
  expect(calls).toEqual([1, 3.5]);
});

it('restarts, and calls callbacks once in each loop', () => {
  const calls: string[] = [];
  tween
    .sequence()
    .appendCallback(() => calls.push('begin'))
    .append(to('a', 10))
    .append(to('a', 0))
    .appendCallback(() => calls.push('end'))
    .setLoops(3);
  wait(2.5);
  expect(box.a).toBeCloseTo(5);
  expect(calls).toEqual(['begin', 'end', 'begin']);
  wait(3.5);
  expect(calls).toEqual(['begin', 'end', 'begin', 'end', 'begin', 'end']);
});

it('goes back and forth', () => {
  const calls: string[] = [];
  const s = tween
    .sequence()
    .append(to('a', 10))
    .appendCallback(() => calls.push('middle'))
    .append(to('b', 10))
    .setLoops(3, LoopType.Yoyo);
  wait(2.5);
  expect(box).toEqual({ a: 10, b: 5 });
  wait(1);
  expect(box).toEqual({ a: 5, b: 0 });
  wait(1);
  expect(box).toEqual({ a: 5, b: 0 });
  wait(1.5);
  expect(box).toEqual({ a: 10, b: 10 });
  expect(calls).toEqual(['middle', 'middle', 'middle']);
  expect(s.isActive).toBe(false);
});

it('adds up when it is incremental, also in another sequence', () => {
  tween.sequence().append(to('a', 10)).appendInterval(1).setLoops(3, LoopType.Incremental);
  wait(2.5);
  expect(box.a).toBeCloseTo(15);
  wait(3.5);
  expect(box.a).toBe(30);

  const inner = tween.sequence().append(to('b', 1)).setLoops(2, LoopType.Incremental);
  tween.sequence().append(inner).setLoops(2, LoopType.Incremental);
  wait(3.5);
  expect(box.b).toBeCloseTo(3.5);
  wait(0.5);
  expect(box.b).toBe(4);
});

it('plays sequences inside of it, with their loops', () => {
  const calls: string[] = [];
  const inner = tween
    .sequence()
    .append(to('a', 10))
    .setLoops(2, LoopType.Yoyo)
    .onComplete(() => calls.push('inner'));
  tween
    .sequence()
    .append(inner)
    .append(to('b', 10))
    .onComplete(() => calls.push('outer'));
  wait(1.5);
  expect(box).toEqual({ a: 5, b: 0 });
  wait(1);
  expect(box).toEqual({ a: 0, b: 5 });
  wait(0.5);
  expect(calls).toEqual(['inner', 'outer']);
});

it('rewinds, restarts and plays backwards to where everything was', () => {
  const s = tween.sequence().append(to('a', 10)).append(to('a', 30)).append(to('b', 5));
  s.setAutoKill(false);
  wait(2.5);
  s.rewind();
  expect(box).toEqual({ a: 0, b: 0 });
  s.play();
  wait(3);
  expect(box).toEqual({ a: 30, b: 5 });
  s.playBackwards();
  wait(1.5);
  expect(box).toEqual({ a: 20, b: 0 });
  wait(2);
  expect(box).toEqual({ a: 0, b: 0 });
  s.restart();
  wait(0.5);
  expect(box.a).toBe(5);
});

it('restarts at once after many loops, in either direction', () => {
  for (const type of [LoopType.Restart, LoopType.Yoyo]) {
    box.a = 0;
    const s = tween
      .sequence()
      .append(to('a', 10, 0.25))
      .append(to('a', 20, 0.25))
      .setLoops(-1, type);
    wait(20.75);
    s.restart();
    expect(box.a).toBe(0);
    wait(0.375);
    expect(box.a).toBeCloseTo(15);
    s.kill();
  }
});

it('skips callbacks when it jumps, unless asked', () => {
  const call = vi.fn();
  const make = () => tween.sequence().appendInterval(1).appendCallback(call).append(to('a', 1));
  make().complete();
  make().goto(1.5);
  expect(call).not.toHaveBeenCalled();
  make().complete(true);
  expect(call).toHaveBeenCalledTimes(1);
});

it('can be killed or rewound by its own callback', () => {
  const s = tween.sequence().append(to('a', 10));
  s.appendCallback(() => s.kill()).append(to('b', 10));
  wait(2);
  expect(s.isActive).toBe(false);
  expect(box).toEqual({ a: 10, b: 0 });

  let again = true;
  const r = tween.sequence().append(to('b', 10));
  r.appendCallback(() => {
    if (again) r.restart();
    again = false;
  }).append(to('a', 0));
  wait(1.5);
  expect(box).toEqual({ a: 10, b: 5 });
  wait(1.5);
  expect(box).toEqual({ a: 0, b: 10 });
});

it('goes on when a tween inside is killed', () => {
  const inside = to('a', 10);
  tween.sequence().append(inside).append(to('b', 10));
  wait(0.5);
  inside.kill();
  wait(1.5);
  expect(box).toEqual({ a: 5, b: 10 });
});

it('refuses what cannot be inside', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const started = to('a', 10);
  wait(0.1);
  const s = tween.sequence().append(started).append(to('b', 1).setLoops(-1));
  s.append(s);
  expect(warn).toHaveBeenCalledTimes(3);
  expect(s.duration).toBe(1);
});

it('plans with the time that a speed takes', () => {
  const s = tween
    .sequence()
    .append(to('a', 10, 5).setSpeedBased())
    .append(to('b', 1));
  expect(s.duration).toBe(3);
  wait(1);
  expect(box.a).toBeCloseTo(5);
});
