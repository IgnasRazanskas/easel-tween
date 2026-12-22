import { Color, Entity, GraphNode, Quat, StandardMaterial, Vec3 } from 'playcanvas';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Ease, LinkBehaviour, LoopType, PathType, RotateMode, tween } from '../src';
import { wait } from './helpers';

let parent: GraphNode;
let node: GraphNode;

beforeEach(() => {
  parent = new GraphNode('parent');
  // What the root of an app has.
  (parent as unknown as { _enabledInHierarchy: boolean })._enabledInHierarchy = true;
  parent.setLocalPosition(10, 0, 0);
  node = new GraphNode('node');
  parent.addChild(node);
});
afterEach(() => void tween.killAll());

function expectVector(actual: Vec3, x: number, y: number, z: number): void {
  expect(actual.x).toBeCloseTo(x, 3);
  expect(actual.y).toBeCloseTo(y, 3);
  expect(actual.z).toBeCloseTo(z, 3);
}

describe('position and scale', () => {
  it('moves in the world and in the parent', () => {
    node.doMove(new Vec3(0, 2, 0), 1).setEase(Ease.Linear);
    wait(0.5);
    expectVector(node.getPosition(), 5, 1, 0);
    wait(0.5);
    node.doLocalMove(new Vec3(1, 1, 1), 1);
    wait(1);
    expectVector(node.getPosition(), 11, 1, 1);
  });

  it('moves axes on their own', () => {
    node.doLocalMoveX(4, 1).setEase(Ease.Linear);
    node.doLocalMoveY(2, 0.5).setEase(Ease.Linear);
    node.doMoveZ(-2, 1).setEase(Ease.Linear);
    wait(0.5);
    expectVector(node.getLocalPosition(), 2, 2, -1);
  });

  it('scales by a number, from a number', () => {
    node.doScale(2, 1).from(0).setEase(Ease.Linear);
    expectVector(node.getLocalScale(), 0, 0, 0);
    wait(0.5);
    expectVector(node.getLocalScale(), 1, 1, 1);
  });

  it('jumps and lands', () => {
    node.doJump(new Vec3(14, 0, 0), 3, 2, 1);
    wait(0.25);
    expectVector(node.getPosition(), 11, 3, 0);
    wait(0.25);
    expectVector(node.getPosition(), 12, 0, 0);
    wait(0.5);
    expectVector(node.getPosition(), 14, 0, 0);
  });

  it('adds blendable moves up', () => {
    node.doBlendableLocalMoveBy(new Vec3(4, 0, 0), 1).setEase(Ease.Linear);
    node
      .doBlendableLocalMoveBy(new Vec3(0, 2, 0), 0.5)
      .setEase(Ease.Linear)
      .setLoops(2, LoopType.Yoyo);
    wait(0.5);
    expectVector(node.getLocalPosition(), 2, 2, 0);
    wait(0.5);
    expectVector(node.getLocalPosition(), 4, 0, 0);
  });

  it.each(['doPunchPosition', 'doShakePosition'] as const)('%s ends where it began', (name) => {
    node.setLocalPosition(1, 2, 3);
    if (name === 'doPunchPosition') node.doPunchPosition(new Vec3(1, 0, 0), 1);
    else node.doShakePosition(1, 0.5);
    let far = 0;
    for (let i = 0; i < 63; i++) {
      wait(1 / 64);
      far = Math.max(far, node.getLocalPosition().distance(new Vec3(1, 2, 3)));
    }
    expect(far).toBeGreaterThan(0.2);
    expect(far).toBeLessThan(1.1);
    wait(1 / 64);
    expectVector(node.getLocalPosition(), 1, 2, 3);
  });
});

describe('rotation', () => {
  const angleTo = (euler: Vec3): number => {
    const change = new Quat().setFromEulerAngles(euler).invert().mul(node.getRotation());
    return (2 * Math.acos(Math.min(1, Math.abs(change.w))) * 180) / Math.PI;
  };

  it('takes the short way', () => {
    node.setLocalEulerAngles(0, 170, 0);
    node.doRotate(new Vec3(0, -170, 0), 1).setEase(Ease.Linear);
    wait(0.5);
    expect(angleTo(new Vec3(0, 180, 0))).toBeCloseTo(0, 1);
    wait(0.5);
    expect(angleTo(new Vec3(0, -170, 0))).toBeCloseTo(0, 1);
  });

  it('makes whole turns', () => {
    node.doLocalRotate(new Vec3(0, 720, 0), 1, RotateMode.FastBeyond360).setEase(Ease.Linear);
    wait(0.125);
    expect(angleTo(new Vec3(0, 90, 0))).toBeCloseTo(0, 1);
  });

  it('adds angles around its own axes or those of the world, over loops too', () => {
    const start = new Vec3(90, 0, 0);
    node.setLocalEulerAngles(start.x, 0, 0);
    node.doRotate(new Vec3(0, 90, 0), 1, RotateMode.WorldAxisAdd);
    wait(1);
    const world = new Quat().setFromEulerAngles(0, 90, 0).mul(new Quat().setFromEulerAngles(start));
    expect(Math.abs(world.dot(node.getRotation()))).toBeCloseTo(1, 4);

    node.setLocalEulerAngles(start.x, 0, 0);
    node
      .doRotate(new Vec3(0, 90, 0), 1, RotateMode.LocalAxisAdd)
      .setEase(Ease.Linear)
      .setLoops(3, LoopType.Incremental);
    wait(2);
    const own = new Quat().setFromEulerAngles(start).mul(new Quat().setFromEulerAngles(0, 180, 0));
    expect(Math.abs(own.dot(node.getRotation()))).toBeCloseTo(1, 4);
  });

  it('adds blendable turns up', () => {
    node.doBlendableRotateBy(new Vec3(0, 30, 0), 1);
    node.doBlendableRotateBy(new Vec3(0, 60, 0), 1);
    wait(1);
    expect(angleTo(new Vec3(0, 90, 0))).toBeCloseTo(0, 1);
  });

  it('looks at a target, upright if asked', () => {
    const target = new GraphNode();
    target.setPosition(20, 5, 0);
    node.doLookAt(target, 1);
    wait(1);
    const direction = new Vec3(10, 5, 0).normalize();
    expectVector(node.forward, direction.x, direction.y, direction.z);
    node.doLookAt(target, 1, 'y');
    wait(1);
    expectVector(node.forward, 1, 0, 0);
    node.doDynamicLookAt(target, 1);
    target.setPosition(10, 0, 8);
    wait(1);
    expectVector(node.forward, 0, 0, 1);
    node.doLookAt(new Vec3(10, 9, 0), 1);
    wait(1);
    expectVector(node.forward, 0, 1, 0);
  });
});

describe('paths', () => {
  it('goes through its points at an even speed, and looks ahead', () => {
    const seen: number[] = [];
    const t = node.doLocalPath([new Vec3(3, 0, 0), new Vec3(3, 0, 1)], 1, {
      type: PathType.Linear,
      lookAt: true,
      onWaypoint: (index) => seen.push(index),
    });
    wait(0.5);
    expect(t.pathLength).toBeCloseTo(4);
    expectVector(node.getLocalPosition(), 2, 0, 0);
    expectVector(node.forward, 1, 0, 0);
    expect(seen).toEqual([0]);
    wait(0.5);
    expectVector(node.getLocalPosition(), 3, 0, 1);
    expect(seen).toEqual([0, 1, 2]);
  });

  it('closes, and reports points in each loop', () => {
    const seen: number[] = [];
    const points = [new Vec3(4, 0, 0), new Vec3(4, 0, 4)];
    const t = node
      .doLocalPath(points, 1, { closed: true, onWaypoint: (index) => seen.push(index) })
      .setLoops(2);
    wait(1.5);
    expect(seen.slice(0, 4)).toEqual([0, 1, 2, 3]);
    t.gotoWaypoint(1);
    expectVector(node.getLocalPosition(), 4, 0, 0);
    wait(0.1);
    expect(t.getPoints(5)).toHaveLength(5);
  });

  it('bends through control points', () => {
    const t = node.doLocalPath([new Vec3(2, 0, 0), new Vec3(0, 2, 0), new Vec3(2, 2, 0)], 1, {
      type: PathType.CubicBezier,
    });
    t.forceInit();
    expectVector(t.getPoint(0.5)!, 1, 1.5, 0);
  });
});

describe('links', () => {
  it('ends with the entity', () => {
    const killed = vi.fn();
    const t = node.doMoveX(5, 1).onKill(killed);
    node.destroy();
    expect(t.isActive).toBe(false);
    expect(killed).toHaveBeenCalledTimes(1);
  });

  it('pauses while the entity is disabled', () => {
    const t = node.doLocalMoveX(8, 1).setEase(Ease.Linear);
    t.setLink(node, LinkBehaviour.PauseOnDisablePlayOnEnable);
    wait(0.5);
    node.enabled = false;
    wait(1);
    expect(node.getLocalPosition().x).toBeCloseTo(4);
    node.enabled = true;
    wait(0.5);
    expect(node.getLocalPosition().x).toBeCloseTo(8);
  });

  it('is controlled through the entity', () => {
    node.doLocalMoveX(8, 1);
    node.doScale(2, 1);
    expect(node.doPause()).toBe(2);
    expect(node.doKill(true)).toBe(2);
    expect(node.getLocalPosition().x).toBe(8);
    expect(node.doKill()).toBe(0);
  });
});

it('adds nothing that is listed with an object', () => {
  expect(Object.keys(new Entity('e')).filter((key) => key.startsWith('do'))).toEqual([]);
  const names: string[] = [];
  for (const key in node) names.push(key);
  expect(names.filter((key) => key.startsWith('do'))).toEqual([]);
});

it('changes materials', () => {
  const material = new StandardMaterial();
  material.diffuse = new Color(0, 0, 0);
  const update = vi.spyOn(material, 'update');
  material.doColor(new Color(1, 0.5, 0), 1).setEase(Ease.Linear);
  material.doFade(0, 1).setEase(Ease.Linear);
  material.doBlendableColor(new Color(0, 0, 0), 1);
  wait(0.5);
  expect(material.diffuse.r).toBeCloseTo(0.5);
  expect(material.opacity).toBeCloseTo(0.5);
  expect(update).toHaveBeenCalled();
  wait(0.5);
  expect(material.diffuse.g).toBeCloseTo(0.5);
});
