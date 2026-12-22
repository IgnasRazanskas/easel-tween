import { Color, Quat, Vec3 } from 'playcanvas';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Ease, LoopType, tween, UpdateType } from '../src';
import { wait } from './helpers';

const box = { value: 0, position: new Vec3(), color: new Color(0, 0, 0), name: 'abc' };
const linear = (end: number, duration = 1) =>
  tween.property(box, 'value', end, duration).setEase(Ease.Linear);

beforeEach(() => {
  box.value = 0;
  box.position.set(0, 0, 0);
  box.name = 'abc';
});
afterEach(() => {
  tween.killAll();
  vi.restoreAllMocks();
});

describe('values', () => {
  it('goes from the current value to the end, and is then killed', () => {
    const t = linear(10);
    wait(0.5);
    expect(box.value).toBeCloseTo(5);
    wait(0.5);
    expect(box.value).toBe(10);
    expect(t.isActive).toBe(false);
    expect(tween.all()).toHaveLength(0);
  });

  it('keeps the vector of a plain property, and does not change the end that was given', () => {
    const { position } = box;
    const end = new Vec3(4, 0, 2);
    tween.property(box, 'position', end, 1).setEase(Ease.Linear);
    wait(0.5);
    expect(box.position).toBe(position);
    expect(position.equalsApprox(new Vec3(2, 0, 1))).toBe(true);
    wait(1);
    expect(end.equals(new Vec3(4, 0, 2))).toBe(true);
  });

  it('gives a new object to a setter', () => {
    const seen: Color[] = [];
    const owner = Object.create({
      get color() {
        return new Color(0, 0, 0);
      },
      set color(value: Color) {
        seen.push(value);
      },
    }) as { color: Color };
    tween.property(owner, 'color', new Color(1, 1, 1), 1);
    wait(2 / 64);
    expect(seen[0]).not.toBe(seen[1]);
  });

  it('turns quaternions the short way', () => {
    const at = new Quat();
    const end = new Quat().setFromEulerAngles(0, 90, 0);
    tween.virtual(new Quat(), end, 1, (value) => at.copy(value)).setEase(Ease.Linear);
    wait(0.5);
    expect(at.getEulerAngles().y).toBeCloseTo(45);
  });

  it('types text, keeping what is not typed over yet', () => {
    tween.property(box, 'name', 'WXYZ', 1).setEase(Ease.Linear);
    wait(0.5);
    expect(box.name).toBe('WXc');
    wait(0.5);
    expect(box.name).toBe('WXYZ');
  });

  it('refuses what cannot be animated', () => {
    expect(() => tween.virtual({} as never, {} as never, 1, () => {})).toThrow(/can only animate/);
  });
});

describe('settings', () => {
  it('reads the start after the delay', () => {
    linear(10).setDelay(1);
    wait(0.5);
    box.value = 6;
    wait(0.5);
    expect(box.value).toBe(6);
    wait(0.5);
    expect(box.value).toBeCloseTo(8);
  });

  it('is relative, speed-based and snaps', () => {
    box.value = 5;
    const t = linear(10, 5).setRelative().setSpeedBased().setSnapping();
    wait(1.125);
    expect(t.duration).toBe(2);
    expect(box.value).toBe(11); // 5 + 5.625, rounded
    wait(1);
    expect(box.value).toBe(15);
  });

  it('plays from a value, or from the end', () => {
    box.value = 4;
    linear(10).from(0);
    expect(box.value).toBe(0);
    wait(1);
    expect(box.value).toBe(10);

    linear(20).from();
    expect(box.value).toBe(20);
    wait(1);
    expect(box.value).toBe(10);

    linear(5).from({ relative: true, immediate: false });
    expect(box.value).toBe(10);
    wait(0.5);
    expect(box.value).toBeCloseTo(12.5);
  });

  it('repeats in each way', () => {
    linear(10).setLoops(2);
    wait(1.25);
    expect(box.value).toBeCloseTo(2.5);
    tween.killAll();

    box.value = 0;
    linear(10).setLoops(2, LoopType.Yoyo);
    wait(1.25);
    expect(box.value).toBeCloseTo(7.5);
    wait(0.75);
    expect(box.value).toBe(0);

    linear(10).setLoops(3, LoopType.Incremental);
    wait(2.5);
    expect(box.value).toBeCloseTo(25);
    wait(0.5);
    expect(box.value).toBe(30);
  });

  it('repeats forever, and never hangs without a duration', () => {
    const t = linear(10).setLoops(-1);
    wait(20.5);
    expect(t.completedLoops).toBe(20);
    expect(t.fullDuration).toBe(Infinity);
    t.kill();
    linear(3, 0).setLoops(-1);
    wait(0.1);
    expect(box.value).toBe(3);
  });

  it('follows its own time scale, that of all tweens, and only its kind of update', () => {
    linear(10).setTimeScale(2);
    wait(0.25);
    expect(box.value).toBeCloseTo(5);
    tween.settings.timeScale = 0;
    wait(1);
    expect(box.value).toBeCloseTo(5);
    tween.settings.timeScale = 1;
    tween.killAll();

    linear(0).setUpdate(UpdateType.Manual);
    wait(1);
    expect(box.value).toBeCloseTo(5);
    tween.manualUpdate(1);
    expect(box.value).toBe(0);
  });

  it('warns about settings that come too late', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const t = linear(10);
    wait(0.1);
    t.setLoops(3).setDelay(1);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(t.loops).toBe(1);
  });

  it('changes the end while it plays', () => {
    const t = linear(10).setAutoKill(false);
    wait(0.5);
    t.changeEndValue(20, { fromCurrent: true });
    expect(box.value).toBeCloseTo(5);
    wait(1);
    expect(box.value).toBe(20);
    t.changeEndValue(0, { duration: 2 }).restart();
    wait(1);
    expect(box.value).toBeCloseTo(2.5); // from 5, the last start
  });
});

describe('control', () => {
  it('calls back in order', () => {
    const calls: string[] = [];
    linear(1, 0.5)
      .setDelay(0.25)
      .setLoops(2)
      .onStart(() => calls.push('start'))
      .onPlay(() => calls.push('play'))
      .onUpdate(() => calls.at(-1) === 'update' || calls.push('update'))
      .onStepComplete(() => calls.push('step'))
      .onComplete(() => calls.push('complete'))
      .onPause(() => calls.push('pause'))
      .onKill(() => calls.push('kill'));
    wait(0.2);
    expect(calls).toEqual([]);
    wait(1.125);
    expect(calls).toEqual([
      'start',
      'play',
      'update',
      'step',
      'update',
      'step',
      'complete',
      'kill',
    ]);
  });

  it('pauses, goes on, turns around and rewinds', () => {
    const rewound = vi.fn();
    const t = linear(10).onRewind(rewound);
    wait(0.5);
    t.pause();
    wait(1);
    expect(box.value).toBeCloseTo(5);
    t.play();
    wait(0.25);
    t.flip();
    wait(0.5);
    expect(box.value).toBeCloseTo(2.5);
    wait(0.5);
    expect(box.value).toBe(0);
    expect(t.isPlaying).toBe(false);
    expect(rewound).toHaveBeenCalledTimes(1);
    t.playForward();
    wait(0.5);
    t.rewind();
    expect(box.value).toBe(0);
    expect(rewound).toHaveBeenCalledTimes(2);
  });

  it('restarts from its own callback', () => {
    let left = 2;
    const t = linear(10).onComplete((self) => {
      if (left-- > 0) self.restart();
    });
    wait(2.5);
    expect(t.isActive).toBe(true);
    expect(box.value).toBeCloseTo(5);
    wait(0.5);
    expect(t.isActive).toBe(false);
  });

  it('completes, and can be kept to play backwards', () => {
    const t = linear(10).setAutoKill(false).complete();
    expect(box.value).toBe(10);
    expect(t.isComplete && t.isActive).toBe(true);
    t.playBackwards();
    wait(0.5);
    expect(box.value).toBeCloseTo(5);
  });

  it('goes to a time and rewinds smoothly without repeating loops', () => {
    const t = linear(10).setLoops(-1, LoopType.Yoyo);
    t.goto(5.25);
    expect(box.value).toBeCloseTo(7.5);
    t.smoothRewind();
    wait(0.25);
    expect(box.value).toBeCloseTo(5);
    wait(0.5);
    expect(box.value).toBe(0);
    expect(t.isPlaying).toBe(false);
  });

  it('is found by id and target', () => {
    linear(10).setId('a');
    linear(20).setId('b');
    expect(tween.pause('a')).toBe(1);
    expect(tween.isTweening('a')).toBe(false);
    expect(tween.isTweening(box)).toBe(true);
    expect(tween.killAll(false, ['a'])).toBe(1);
    expect(tween.kill(box, true)).toBe(1);
    expect(box.value).toBe(10);
  });

  it('can be waited for, also when it is killed', async () => {
    const done: string[] = [];
    const t = linear(10).setLoops(2);
    const waits = [
      t.waitForStart().then(() => done.push('start')),
      t.waitForElapsedLoops(1).then(() => done.push('loop')),
      t.waitForCompletion().then(() => done.push('complete')),
      t.waitForRewind().then(() => done.push('rewind')),
    ];
    wait(1.25);
    await Promise.resolve();
    await Promise.resolve();
    expect(done).toEqual(['rewind', 'start', 'loop']);
    t.kill();
    await Promise.all(waits);
    expect(done).toContain('complete');
  });

  it('keeps errors to the tween that has them', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = tween.to(
      () => 0,
      () => {
        throw new Error('no');
      },
      1,
      1,
    );
    linear(10).onUpdate(() => {
      throw new Error('callback');
    });
    wait(1);
    expect(broken.isActive).toBe(false);
    expect(box.value).toBe(10);
    expect(error).toHaveBeenCalled();
  });

  it('calls a function later', () => {
    const call = vi.fn();
    tween.delayedCall(0.5, call);
    wait(0.45);
    expect(call).not.toHaveBeenCalled();
    wait(0.1);
    expect(call).toHaveBeenCalledTimes(1);
    expect(tween.all()).toHaveLength(0);
  });
});
