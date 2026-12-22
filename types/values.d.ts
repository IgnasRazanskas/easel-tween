import { Color, Quat, Vec2, Vec3, Vec4 } from 'playcanvas';
/** What a tween can animate. */
export type Tweenable = number | string | Vec2 | Vec3 | Vec4 | Quat | Color;
/** `T`, or for a literal such as `5` the type it belongs to. */
export type Widen<T> = T extends number ? number : T extends string ? string : T;
/** How to calculate with one kind of value. A change is what takes the start to the end. */
export interface ValueType<T> {
    copy(value: T): T;
    /** The change from one value to another. */
    difference(from: T, to: T): T;
    /** `value` after `change`. */
    add(value: T, change: T): T;
    /** `start` after a share of `change`. Can write to `out`, which is not kept between frames. */
    blend(start: T, change: T, share: number, out: T): T;
    /** How far a change is, for speed-based tweens. */
    length(change: T): number;
    round?(value: T): T;
}
/** Types the end over the start, one character after another. */
export declare function typeText(from: string, to: string, share: number, hidden?: () => string): string;
export declare const colorsWithAlpha: ValueType<Color>;
/** Most components keep the opacity apart from the color. */
export declare const colorsWithoutAlpha: ValueType<Color>;
/** How to calculate with a value. Throws if tweens cannot animate it. */
export declare function valueType<T>(value: T): ValueType<T>;
