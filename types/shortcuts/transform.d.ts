import { GraphNode, Quat, Vec3 } from 'playcanvas';
import { type PathMotion, type PathOptions } from '../motion';
import { Motion, type Tweener } from '../tweener';
import { RotateMode, type ShakeRandomness } from '../types';
/** Something to look at: a position in the world, or an entity. */
export type LookTarget = Vec3 | GraphNode;
/** An axis whose difference in position is ignored, so `'y'` keeps an object upright. */
export type LookAxis = 'x' | 'y' | 'z';
/** Tweens of the position, rotation and scale of an entity. */
export interface TransformTweens {
    /**
     * Moves to a position in the world.
     * @param end The position.
     * @param duration Seconds.
     * @example
     * this.entity.doMove(new Vec3(0, 5, 0), 1).setEase(Ease.OutBounce);
     */
    doMove(end: Vec3, duration: number): Tweener<Vec3>;
    /** Moves to an X position in the world, and leaves Y and Z to others. */
    doMoveX(end: number, duration: number): Tweener<number>;
    /** Moves to a Y position in the world, and leaves X and Z to others. */
    doMoveY(end: number, duration: number): Tweener<number>;
    /** Moves to a Z position in the world, and leaves X and Y to others. */
    doMoveZ(end: number, duration: number): Tweener<number>;
    /** Moves to a position relative to the parent. */
    doLocalMove(end: Vec3, duration: number): Tweener<Vec3>;
    /** Moves to an X position relative to the parent, and leaves Y and Z to others. */
    doLocalMoveX(end: number, duration: number): Tweener<number>;
    /** Moves to a Y position relative to the parent, and leaves X and Z to others. */
    doLocalMoveY(end: number, duration: number): Tweener<number>;
    /** Moves to a Z position relative to the parent, and leaves X and Y to others. */
    doLocalMoveZ(end: number, duration: number): Tweener<number>;
    /**
     * Turns to a rotation in the world.
     * @param end Angles in degrees, or how much to turn for the `…AxisAdd` modes.
     * @param duration Seconds.
     * @param mode How to get there. Usually `RotateMode.Fast`, the shortest way.
     * @example
     * // Spin forever
     * this.entity
     *   .doRotate(new Vec3(0, 360, 0), 2, RotateMode.LocalAxisAdd)
     *   .setEase(Ease.Linear)
     *   .setLoops(-1);
     */
    doRotate(end: Vec3, duration: number, mode?: RotateMode): Tweener<Vec3>;
    /** Turns to a rotation relative to the parent. See {@link doRotate}. */
    doLocalRotate(end: Vec3, duration: number, mode?: RotateMode): Tweener<Vec3>;
    /** Turns to a rotation in the world, the shortest way. */
    doRotateQuaternion(end: Quat, duration: number): Tweener<Quat>;
    /** Turns to a rotation relative to the parent, the shortest way. */
    doLocalRotateQuaternion(end: Quat, duration: number): Tweener<Quat>;
    /**
     * Turns the front (-Z) to a target, at the position it has when the tween starts.
     * @param target A position in the world, or an entity.
     * @param duration Seconds.
     * @param ignore An axis to ignore, such as `'y'` to stay upright.
     * @param up What is up. Usually `Vec3.UP`.
     */
    doLookAt(target: LookTarget, duration: number, ignore?: LookAxis, up?: Vec3): Tweener<Vec3>;
    /** Turns the front (-Z) to a target that moves meanwhile. See {@link doLookAt}. */
    doDynamicLookAt(target: LookTarget, duration: number, ignore?: LookAxis, up?: Vec3): Motion;
    /**
     * Scales to a size relative to the parent.
     * @param end One number for all axes, or a `Vec3`.
     * @param duration Seconds.
     * @example
     * this.entity.doScale(1, 0.3).from(0).setEase(Ease.OutBack);
     */
    doScale(end: number | Vec3, duration: number): Tweener<number | Vec3>;
    /** Scales along X, and leaves Y and Z to others. */
    doScaleX(end: number, duration: number): Tweener<number>;
    /** Scales along Y, and leaves X and Z to others. */
    doScaleY(end: number, duration: number): Tweener<number>;
    /** Scales along Z, and leaves X and Y to others. */
    doScaleZ(end: number, duration: number): Tweener<number>;
    /**
     * Jumps to a position in the world.
     * @param end Where to land.
     * @param power How high each jump is, in units.
     * @param jumps How many jumps.
     * @param duration Seconds of all jumps together.
     */
    doJump(end: Vec3, power: number, jumps: number, duration: number): Motion;
    /** Jumps to a position relative to the parent. See {@link doJump}. */
    doLocalJump(end: Vec3, power: number, jumps: number, duration: number): Motion;
    /**
     * Moves along points in the world, from where it is, at an even speed.
     * @param points Where to go through. The start is not one of them.
     * @param duration Seconds.
     * @param options The shape of the way, and whether to close it and to look ahead.
     * @example
     * this.entity.doPath([new Vec3(2, 0, 0), new Vec3(2, 0, 2)], 3, { closed: true, lookAt: true });
     */
    doPath(points: readonly Vec3[], duration: number, options?: PathOptions): PathMotion;
    /** Moves along points relative to the parent. See {@link doPath}. */
    doLocalPath(points: readonly Vec3[], duration: number, options?: PathOptions): PathMotion;
    /**
     * Swings the position in a direction and back, like a spring.
     * @param amount The direction, and how far the first swing goes.
     * @param duration Seconds.
     * @param vibrato How many swings per second. Usually 10.
     * @param elasticity How far it swings to the other side, from 0 to 1. Usually 1.
     */
    doPunchPosition(amount: Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
    /** Swings the rotation, by angles in degrees around its own axes. See {@link doPunchPosition}. */
    doPunchRotation(amount: Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
    /**
     * Swings the scale, for example when something is clicked. See {@link doPunchPosition}.
     * @param amount How much is added to the scale. One number is for all axes.
     */
    doPunchScale(amount: number | Vec3, duration: number, vibrato?: number, elasticity?: number): Motion;
    /**
     * Shakes the position, and ends where it began.
     * @param duration Seconds.
     * @param strength How far, in units. A `Vec3` sets each axis. Usually 1.
     * @param vibrato How many shakes per second. Usually 10.
     * @param randomness How much the direction varies, in degrees from 0 to 180. Usually 90.
     * @param fadeOut Whether it gets weaker towards the end. Usually true.
     * @param mode `ShakeRandomness.Harmonic` is softer.
     */
    doShakePosition(duration: number, strength?: number | Vec3, vibrato?: number, randomness?: number, fadeOut?: boolean, mode?: ShakeRandomness): Motion;
    /** Shakes the rotation. The strength is in degrees, usually 90. See {@link doShakePosition}. */
    doShakeRotation(duration: number, strength?: number | Vec3, vibrato?: number, randomness?: number, fadeOut?: boolean, mode?: ShakeRandomness): Motion;
    /** Shakes the scale. See {@link doShakePosition}. */
    doShakeScale(duration: number, strength?: number | Vec3, vibrato?: number, randomness?: number, fadeOut?: boolean, mode?: ShakeRandomness): Motion;
    /**
     * Moves by an amount in the world. Unlike other tweens, several of these on one entity add up.
     * @param by How far to move.
     * @param duration Seconds.
     */
    doBlendableMoveBy(by: Vec3, duration: number): Tweener<Vec3>;
    /** Moves by an amount relative to the parent. See {@link doBlendableMoveBy}. */
    doBlendableLocalMoveBy(by: Vec3, duration: number): Tweener<Vec3>;
    /** Turns by angles around the axes of the world. Several of these add up. */
    doBlendableRotateBy(by: Vec3, duration: number): Tweener<Vec3>;
    /** Turns by angles around its own axes. Several of these add up. */
    doBlendableLocalRotateBy(by: Vec3, duration: number): Tweener<Vec3>;
    /** Adds to the scale. Several of these add up. */
    doBlendableScaleBy(by: number | Vec3, duration: number): Tweener<number | Vec3>;
}
declare module 'playcanvas' {
    interface GraphNode extends TransformTweens {
    }
}
