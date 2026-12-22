import { Vec3 } from 'playcanvas';
import { PathType } from './types';
import { Motion } from './tweener';
/** Options of `doPath` and `doLocalPath`. */
export interface PathOptions {
    /** The shape of the way through the points. Usually `PathType.CatmullRom`. */
    type?: PathType;
    /** Whether it goes back to where it started, after the last point. */
    closed?: boolean;
    /** Whether the points are added to the position at the start. */
    relative?: boolean;
    /**
     * What the front (-Z) of the object turns to: `true` for where it is going, or an entity or
     * position to keep looking at. Without it, the object does not turn.
     */
    lookAt?: boolean | Vec3 | {
        getPosition(): Vec3;
    };
    /** What is up for `lookAt`. Usually `Vec3.UP`. */
    up?: Vec3;
    /** Called with the index of each point that it passes. 0 is the start, 1 the first point given. */
    onWaypoint?: (index: number) => void;
}
/** A way through points at an even speed. Made by `doPath` and `doLocalPath`. */
export declare class PathMotion extends Motion {
    /** How long the way is, in units. 0 until the tween starts, or `forceInit` is called. */
    get pathLength(): number;
    /** The position at a share of the way, from 0 to 1. Null until the tween starts. */
    getPoint(share: number): Vec3 | null;
    /** Points along the way, for example to draw it. Empty until the tween starts. */
    getPoints(count?: number): Vec3[];
    /** Goes to a point at once. 0 is the start, 1 the first point that was given. */
    gotoWaypoint(index: number, andPlay?: boolean): this;
}
