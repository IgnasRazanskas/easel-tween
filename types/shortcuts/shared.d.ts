import type { Tween } from '../tween';
import { type Access, Tweener } from '../tweener';
import type { ValueType, Widen } from '../values';
/** Adds methods to a class of the engine, except those it has already. */
export declare function install<T extends object>(prototype: T, methods: object): void;
/** Sets what a tween belongs to, and kills it along with the entity. */
export declare function bind<T extends Tween>(target: unknown, tween: T): T;
export declare function animate<Input, Value>(target: unknown, access: Access<Input, Value>, end: Input | (() => Input), duration: number): Tweener<Input>;
/** Animates a property whose setter copies what it is given, as those of the engine do. */
export declare function animateKey<T extends object, K extends keyof T>(target: T, key: K, end: Widen<T[K]>, duration: number, options?: {
    type?: ValueType<never>;
    after?: () => void;
}): Tweener<Widen<T[K]>>;
