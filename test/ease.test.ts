import { Curve } from 'playcanvas';
import { describe, expect, it } from 'vitest';
import { Ease, steps, tween } from '../src';

const at = (time: number, ...rest: [ease: Ease, overshoot?: number, period?: number]) =>
  tween.evaluate(0, 1, time, ...rest);

describe('eases', () => {
  it.each(Object.values(Ease).filter((ease) => !ease.includes('Flash')))(
    '%s goes from 0 to 1 and is smooth',
    (ease) => {
      expect(at(0, ease)).toBeCloseTo(0, 6);
      expect(at(1, ease)).toBeCloseTo(1, 6);
      let last = 0;
      for (let i = 1; i <= 1000; i++) {
        const value = at(i / 1000, ease);
        expect(Math.abs(value - last)).toBeLessThan(0.05);
        last = value;
      }
    },
  );

  it('match known values', () => {
    expect(at(0.5, Ease.InQuad)).toBeCloseTo(0.25);
    expect(at(0.5, Ease.OutQuad)).toBeCloseTo(0.75);
    expect(at(0.25, Ease.InOutCubic)).toBeCloseTo(0.0625);
    expect(at(0.5, Ease.OutBounce)).toBeCloseTo(0.765625);
    expect(at(0.5, Ease.InSine)).toBeCloseTo(1 - Math.SQRT1_2);
    expect(at(0.5, Ease.InBack)).toBeCloseTo(-0.0877, 3);
  });

  it.each([Ease.Flash, Ease.InFlash, Ease.OutFlash, Ease.InOutFlash])('%s flashes', (ease) => {
    expect(at(1, ease, 4)).toBeCloseTo(0);
    expect(at(1, ease, 5)).toBeCloseTo(1);
    expect(at(1, ease, 5, 1)).toBeCloseTo(1);
  });

  it('weakens flashes', () => {
    expect(at(0.25, Ease.Flash, 2)).toBeCloseTo(0.5);
    expect(at(0.75, Ease.Flash, 2, 1)).toBeCloseTo(0.125);
    expect(at(0.25, Ease.Flash, 2, -1)).toBeCloseTo(0.125);
  });

  it('takes curves, functions and steps', () => {
    const curve = new Curve([0, 0, 1, 2]);
    curve.type = 0;
    expect(tween.evaluate(0, 10, 0.5, curve)).toBeCloseTo(10);
    expect(tween.evaluate(0, 10, 0.5, (t) => t * t)).toBeCloseTo(2.5);
    const stepped = steps(4, Ease.Linear);
    expect([0.1, 0.3, 0.99, 1].map(stepped)).toEqual([0, 0.25, 0.75, 1]);
  });

  it('refuses unknown names', () => {
    expect(() => at(0, 'OutBanana' as Ease)).toThrow('Unknown ease "OutBanana"');
  });
});
