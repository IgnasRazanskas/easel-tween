// Checked by `npm run typecheck`, not run: what editors know about the API.
import { Color, type Entity, Script, Vec3 } from 'playcanvas';
import { Ease, type Motion, type PathMotion, tween, type Tweener } from '../src';

declare const entity: Entity;
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
function is<A>() {
  return <B>(_value: B, _same: Equal<A, B>): void => {};
}

is<Tweener<Vec3>>()(entity.doMove(new Vec3(), 1).setEase(Ease.OutBack).setLoops(-1), true);
is<Motion>()(entity.doJump(new Vec3(), 1, 1, 1).setEase('Linear'), true);
is<PathMotion>()(entity.doPath([new Vec3()], 1).setId('a'), true);
is<Tweener<number>>()(entity.camera!.doFov(60, 1), true);
is<Tweener<number>>()(tween.property(entity.camera!, 'fov', 60, 1), true);
is<Tweener<Color>>()(tween.property({ color: new Color() }, 'color', new Color(), 1), true);
entity
  .doScale(1, 1)
  .from(0)
  .onComplete((self) => self.changeEndValue(new Vec3(), { duration: 2 }));

export class Example extends Script {
  speed = 1;
  title = '';
  test(): void {
    is<Tweener<number>>()(tween.property(this, 'speed', 5, 1), true);
    is<Tweener<string>>()(tween.property(this, 'title', 'end', 1), true);
    // @ts-expect-error A number cannot become a text.
    tween.property(this, 'speed', 'fast', 1);
    // @ts-expect-error There is no such property.
    tween.property(this, 'sped', 5, 1);
    // @ts-expect-error A function cannot be animated.
    tween.property(this, 'test', 5, 1);
    // @ts-expect-error There is no such ease.
    this.entity.doMoveX(5, 1).setEase('OutBanana');
    // @ts-expect-error A shake has no end to change.
    this.entity.doShakePosition(1).changeEndValue(new Vec3());
  }
}
