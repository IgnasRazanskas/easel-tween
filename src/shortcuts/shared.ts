import { Component, GraphNode } from 'playcanvas';
import type { Tween } from '../tween';
import { type Access, Tweener } from '../tweener';
import type { ValueType, Widen } from '../values';

/** Adds methods to a class of the engine, except those it has already. */
export function install<T extends object>(prototype: T, methods: object): void {
  for (const [name, value] of Object.entries(methods)) {
    if (name in prototype) continue;
    Object.defineProperty(prototype, name, { value, configurable: true, writable: true });
  }
}

/** Sets what a tween belongs to, and kills it along with the entity. */
export function bind<T extends Tween>(target: unknown, tween: T): T {
  tween.target = target;
  const node =
    target instanceof GraphNode ? target : target instanceof Component ? target.entity : undefined;
  if (node) tween.setLink(node);
  return tween;
}

export function animate<Input, Value>(
  target: unknown,
  access: Access<Input, Value>,
  end: Input | (() => Input),
  duration: number,
): Tweener<Input> {
  return bind(target, new Tweener<Input>(access as unknown as Access<Input, never>, end, duration));
}

/** Animates a property whose setter copies what it is given, as those of the engine do. */
export function animateKey<T extends object, K extends keyof T>(
  target: T,
  key: K,
  end: Widen<T[K]>,
  duration: number,
  options: { type?: ValueType<never>; after?: () => void } = {},
): Tweener<Widen<T[K]>> {
  const access: Access<Widen<T[K]>, T[K]> = {
    get: () => target[key],
    set(value) {
      target[key] = value;
      options.after?.();
    },
    ...(options.type ? { type: options.type as unknown as ValueType<T[K]> } : {}),
  };
  return animate(target, access, end, duration);
}
