import {
  AnimComponent,
  AnimComponentLayer,
  AppBase,
  CameraComponent,
  type CanvasFont,
  Color,
  ElementComponent,
  LayoutGroupComponent,
  LightComponent,
  Material,
  MeshInstance,
  ScrollbarComponent,
  ScrollViewComponent,
  SoundComponent,
  SoundInstance,
  SoundSlot,
  SpriteComponent,
  StandardMaterial,
  Vec2,
  Vec3,
  type Vec4,
} from 'playcanvas';
import { Ease } from '../ease';
import { shake, type VectorAccess } from '../motion';
import type { Motion, Tweener } from '../tweener';
import { ScrambleMode } from '../types';
import { colorsWithoutAlpha, typeText, type ValueType, valueType } from '../values';
import { animate, animateKey, bind, install } from './shared';

// --- What the methods are ------------------------------------------------------------------

/** Tweens of a camera. */
export interface CameraTweens {
  /** Changes the background color, with its alpha. */
  doColor(end: Color, duration: number): Tweener<Color>;
  /** Changes the field of view, in degrees. */
  doFov(end: number, duration: number): Tweener<number>;
  /** Changes half the height that an orthographic camera sees, in units. */
  doOrthoHeight(end: number, duration: number): Tweener<number>;
  /** Changes the distance at which the camera begins to see. */
  doNearClip(end: number, duration: number): Tweener<number>;
  /** Changes the distance up to which the camera sees. */
  doFarClip(end: number, duration: number): Tweener<number>;
  /** Changes the part of the screen it draws to: left, bottom, width and height, from 0 to 1. */
  doRect(end: Vec4, duration: number): Tweener<Vec4>;
  /**
   * Shakes the camera left, right, up and down in its own view, and ends where it began.
   * @param duration Seconds.
   * @param strength How far, in units. A `Vec3` sets each axis. Usually 0.5.
   * @param vibrato How many shakes per second. Usually 10.
   * @param randomness How much the direction varies, in degrees from 0 to 180. Usually 90.
   * @param fadeOut Whether it gets weaker towards the end. Usually true.
   * @example
   * this.entity.camera.doShakePosition(0.4, 0.3, 20);
   */
  doShakePosition(
    duration: number,
    strength?: number | Vec3,
    vibrato?: number,
    randomness?: number,
    fadeOut?: boolean,
  ): Motion;
}

/** Tweens of a light. */
export interface LightTweens {
  /** Changes the color. */
  doColor(end: Color, duration: number): Tweener<Color>;
  /** Adds the way to a color. Unlike `doColor`, several of these add up. */
  doBlendableColor(end: Color, duration: number): Tweener<Color>;
  /** Changes the brightness. */
  doIntensity(end: number, duration: number): Tweener<number>;
  /** Changes how far a point or spot light reaches. */
  doRange(end: number, duration: number): Tweener<number>;
  /** Changes how dark the shadows are, from 0 to 1. */
  doShadowIntensity(end: number, duration: number): Tweener<number>;
  /** Changes the angle at which a spot light begins to fade, in degrees. */
  doInnerConeAngle(end: number, duration: number): Tweener<number>;
  /** Changes the angle at which a spot light ends, in degrees. */
  doOuterConeAngle(end: number, duration: number): Tweener<number>;
}

/** Options of `doText`. */
export interface TextOptions {
  /** Shows random characters where the text is not typed yet: a `ScrambleMode`, or the characters to pick from. */
  scramble?: ScrambleMode | (string & {});
  /** Whether to type after the current text instead of over it. */
  append?: boolean;
}

/** Tweens of a UI element. Those of its position and scale are on the entity. */
export interface ElementTweens {
  /** Changes the color of an image or text. The opacity stays; see {@link doFade}. */
  doColor(end: Color, duration: number): Tweener<Color>;
  /** Adds the way to a color. Unlike `doColor`, several of these add up. */
  doBlendableColor(end: Color, duration: number): Tweener<Color>;
  /**
   * Changes the opacity of an image or text, from 0 to 1. That of its children stays.
   * @example
   * this.entity.element.doFade(0, 0.5);
   */
  doFade(end: number, duration: number): Tweener<number>;
  /** Moves to a position relative to the anchor. */
  doAnchorPos(end: Vec2, duration: number): Tweener<Vec2>;
  /** Moves to an X position relative to the anchor. */
  doAnchorPosX(end: number, duration: number): Tweener<number>;
  /** Moves to a Y position relative to the anchor. */
  doAnchorPosY(end: number, duration: number): Tweener<number>;
  /** Changes the width and height. Has no effect on an axis that is stretched. */
  doSize(end: Vec2, duration: number): Tweener<Vec2>;
  /** Changes the width. */
  doWidth(end: number, duration: number): Tweener<number>;
  /** Changes the height. */
  doHeight(end: number, duration: number): Tweener<number>;
  /** Changes the anchor: left, bottom, right and top, from 0 to 1. */
  doAnchor(end: Vec4, duration: number): Tweener<Vec4>;
  /** Changes the pivot, from 0 to 1. */
  doPivot(end: Vec2, duration: number): Tweener<Vec2>;
  /** Changes the margin of a stretched element: left, bottom, right and top. */
  doMargin(end: Vec4, duration: number): Tweener<Vec4>;
  /** Changes the font size of a text. */
  doFontSize(end: number, duration: number): Tweener<number>;
  /** Changes the color of the outline of a text, with its alpha. */
  doOutlineColor(end: Color, duration: number): Tweener<Color>;
  /** Changes the thickness of the outline of a text, from 0 to 1. */
  doOutlineThickness(end: number, duration: number): Tweener<number>;
  /**
   * Types a text over the current one, at an even speed.
   * @param end The whole text.
   * @param duration Seconds.
   * @param options Scrambled characters, or typing after the current text.
   * @example
   * this.entity.element.doText('Welcome back', 1.5).from('');
   */
  doText(end: string, duration: number, options?: TextOptions): Tweener<string>;
  /**
   * Counts from one number to another in the text.
   * @param from Where to start.
   * @param to Where to go.
   * @param duration Seconds.
   * @param format Turns a number into text. Usually whole numbers such as `12,345`.
   * @example
   * this.entity.element.doCounter(0, 100, 1, (value) => `${Math.round(value)}%`);
   */
  doCounter(
    from: number,
    to: number,
    duration: number,
    format?: (value: number) => string,
  ): Tweener<number>;
}

/** Tweens of a sprite. */
export interface SpriteTweens {
  /** Changes the color. The opacity stays; see {@link doFade}. */
  doColor(end: Color, duration: number): Tweener<Color>;
  /** Adds the way to a color. Unlike `doColor`, several of these add up. */
  doBlendableColor(end: Color, duration: number): Tweener<Color>;
  /** Changes the opacity, from 0 to 1. */
  doFade(end: number, duration: number): Tweener<number>;
  /** Changes the width and height of a sliced or tiled sprite. */
  doSize(end: Vec2, duration: number): Tweener<Vec2>;
}

/** Tweens of a sound component, slot or instance. */
export interface SoundTweens {
  /** Changes the volume, from 0 to 1. */
  doFade(end: number, duration: number): Tweener<number>;
  /** Changes the pitch. 1 is as recorded, 2 an octave higher. */
  doPitch(end: number, duration: number): Tweener<number>;
}

/** Tweens of an anim component. */
export interface AnimTweens {
  /** Changes the speed of the animations. */
  doSpeed(end: number, duration: number): Tweener<number>;
  /** Changes a number parameter of the animation graph. */
  doFloat(name: string, end: number, duration: number): Tweener<number>;
}

/** Tweens of a layer of an anim component. */
export interface AnimLayerTweens {
  /** Changes how much the layer shows, from 0 to 1. */
  doWeight(end: number, duration: number): Tweener<number>;
}

/** Tweens of a scroll view. */
export interface ScrollViewTweens {
  /** Scrolls to a place, from 0 (start) to 1 (end) on each axis. */
  doScroll(end: Vec2, duration: number): Tweener<Vec2>;
  /** Scrolls sideways, from 0 (left) to 1 (right). */
  doScrollX(end: number, duration: number): Tweener<number>;
  /** Scrolls up and down, from 0 (top) to 1 (bottom). */
  doScrollY(end: number, duration: number): Tweener<number>;
}

/** Tweens of a scrollbar. */
export interface ScrollbarTweens {
  /** Moves the handle, from 0 to 1. */
  doValue(end: number, duration: number): Tweener<number>;
}

/** Tweens of a layout group. */
export interface LayoutGroupTweens {
  /** Changes the space between the children, horizontal and vertical. */
  doSpacing(end: Vec2, duration: number): Tweener<Vec2>;
  /** Changes the padding: left, bottom, right and top. */
  doPadding(end: Vec4, duration: number): Tweener<Vec4>;
}

/** Tweens of the parameters of a shader. */
export interface ShaderParameterTweens {
  /**
   * Changes a number parameter (uniform) of the shader. It starts from 0 if it was not set before,
   * unless `from` gives a start.
   * @example
   * // Only this object fades, not others with the same material.
   * this.entity.render.meshInstances[0].doFloat('material_opacity', 0, 1).from(1);
   */
  doFloat(name: string, end: number, duration: number): Tweener<number>;
}

/**
 * Tweens of a material. They change every object that uses it; give an object its own with
 * `meshInstance.material = meshInstance.material.clone()`.
 */
export interface StandardMaterialTweens {
  /** Changes the diffuse color. */
  doColor(end: Color, duration: number): Tweener<Color>;
  /** Adds the way to a diffuse color. Unlike `doColor`, several of these add up. */
  doBlendableColor(end: Color, duration: number): Tweener<Color>;
  /** Changes the opacity, from 0 to 1. Only shows if the material has blending. */
  doFade(end: number, duration: number): Tweener<number>;
  /** Changes the color of the light it gives off. */
  doEmissive(end: Color, duration: number): Tweener<Color>;
  /** Changes how strong the light is that it gives off. */
  doEmissiveIntensity(end: number, duration: number): Tweener<number>;
  /** Changes how smooth it is, from 0 to 1. */
  doGloss(end: number, duration: number): Tweener<number>;
  /** Changes how metallic it is, from 0 to 1. */
  doMetalness(end: number, duration: number): Tweener<number>;
  /** Moves the diffuse image over the surface. */
  doOffset(end: Vec2, duration: number): Tweener<Vec2>;
  /** Changes how often the diffuse image repeats. */
  doTiling(end: Vec2, duration: number): Tweener<Vec2>;
}

/** Tweens of the app. */
export interface AppTweens {
  /**
   * Changes the speed of the game, for example for slow motion. Ignores that speed itself.
   * @example
   * this.app.doTimeScale(0.2, 0.3);
   */
  doTimeScale(end: number, duration: number): Tweener<number>;
}

declare module 'playcanvas' {
  interface CameraComponent extends CameraTweens {}
  interface LightComponent extends LightTweens {}
  interface ElementComponent extends ElementTweens {}
  interface SpriteComponent extends SpriteTweens {}
  interface SoundComponent extends SoundTweens {}
  interface SoundSlot extends SoundTweens {}
  interface SoundInstance extends SoundTweens {}
  interface AnimComponent extends AnimTweens {}
  interface AnimComponentLayer extends AnimLayerTweens {}
  interface ScrollViewComponent extends ScrollViewTweens {}
  interface ScrollbarComponent extends ScrollbarTweens {}
  interface LayoutGroupComponent extends LayoutGroupTweens {}
  interface Material extends ShaderParameterTweens {}
  interface MeshInstance extends ShaderParameterTweens {}
  interface StandardMaterial extends StandardMaterialTweens {}
  interface AppBase extends AppTweens {}
}

// --- How they work -------------------------------------------------------------------------

type Methods<Tweens, Target> = Tweens & ThisType<Target>;
type Keys<T, V> = { [K in keyof T]-?: T[K] extends V ? K : never }[keyof T];

/** The color without its alpha, which most components keep apart. */
function rgb<T extends object>(
  target: T,
  key: keyof T,
  end: Color,
  duration: number,
  after?: () => void,
): Tweener<Color> {
  const object = target as Record<PropertyKey, unknown> as Record<string, Color>;
  return animateKey(object, key as string, end as never, duration, {
    type: colorsWithoutAlpha as unknown as ValueType<never>,
    ...(after ? { after } : {}),
  }) as unknown as Tweener<Color>;
}

/** Adds only what changed since the last frame, so that several tweens can share a color. */
function blendableRgb<T extends object>(
  target: T,
  key: keyof T,
  end: Color,
  duration: number,
  after?: () => void,
): Tweener<Color> {
  const object = target as unknown as Record<string, Color>;
  const name = key as string;
  const last = new Color(0, 0, 0);
  const next = new Color();
  const goal = end.clone();
  const access = {
    type: colorsWithoutAlpha,
    get: () => last.set(0, 0, 0).clone(),
    set(value: Color) {
      next.copy(object[name]!);
      for (const channel of ['r', 'g', 'b'] as const) {
        next[channel] += value[channel] - last[channel];
      }
      last.copy(value);
      object[name] = next;
      after?.();
    },
  };
  return animate(
    target,
    access,
    () => colorsWithoutAlpha.difference(object[name]!, goal),
    duration,
  );
}

/** The width and height of something, as one value. */
function size<T extends { width: number; height: number }>(
  target: T,
  end: Vec2,
  duration: number,
): Tweener<Vec2> {
  const access = {
    get: () => new Vec2(target.width, target.height),
    set(value: Vec2) {
      target.width = value.x;
      target.height = value.y;
    },
  };
  return animate(target, access, end, duration);
}

install(CameraComponent.prototype, {
  doColor(end, duration) {
    return animateKey(this, 'clearColor', end, duration);
  },
  doFov(end, duration) {
    return animateKey(this, 'fov', end, duration);
  },
  doOrthoHeight(end, duration) {
    return animateKey(this, 'orthoHeight', end, duration);
  },
  doNearClip(end, duration) {
    return animateKey(this, 'nearClip', end, duration);
  },
  doFarClip(end, duration) {
    return animateKey(this, 'farClip', end, duration);
  },
  doRect(end, duration) {
    return animateKey(this, 'rect', end, duration);
  },
  doShakePosition(duration, strength = 0.5, vibrato, randomness, fadeOut) {
    const { entity } = this;
    const start = new Vec3();
    const offset = new Vec3();
    const access: VectorAccess = {
      get() {
        start.copy(entity.getLocalPosition());
        return Vec3.ZERO as Vec3;
      },
      set(value) {
        entity.getLocalRotation().transformVector(value, offset);
        entity.setLocalPosition(offset.add(start));
      },
    };
    const motion = shake(access, duration, strength, vibrato, randomness, fadeOut, undefined, true);
    return bind(this, motion);
  },
} satisfies Methods<CameraTweens, CameraComponent>);

install(LightComponent.prototype, {
  doColor(end, duration) {
    return rgb(this, 'color', end, duration);
  },
  doBlendableColor(end, duration) {
    return blendableRgb(this, 'color', end, duration);
  },
  doIntensity(end, duration) {
    return animateKey(this, 'intensity', end, duration);
  },
  doRange(end, duration) {
    return animateKey(this, 'range', end, duration);
  },
  doShadowIntensity(end, duration) {
    return animateKey(this, 'shadowIntensity', end, duration);
  },
  doInnerConeAngle(end, duration) {
    return animateKey(this, 'innerConeAngle', end, duration);
  },
  doOuterConeAngle(end, duration) {
    return animateKey(this, 'outerConeAngle', end, duration);
  },
} satisfies Methods<LightTweens, LightComponent>);

const letters = 'abcdefghijklmnopqrstuvwxyz';
const scrambles: Record<string, string> = {
  [ScrambleMode.None]: '',
  [ScrambleMode.All]: `${letters}${letters.toUpperCase()}0123456789`,
  [ScrambleMode.Uppercase]: letters.toUpperCase(),
  [ScrambleMode.Lowercase]: letters,
  [ScrambleMode.Numerals]: '0123456789',
};

function setText(element: ElementComponent, text: string): void {
  // Fonts drawn from a TrueType file only have the characters that were asked for.
  const font = element.font as Partial<CanvasFont> | null;
  font?.updateTextures?.(text.replace(/[\r\n\t]/g, ''));
  element.text = text;
}

function anchorPosition(element: ElementComponent, axis: 'x' | 'y') {
  const { entity } = element;
  return {
    get: () => entity.getLocalPosition()[axis],
    set(value: number) {
      const { x, y, z } = entity.getLocalPosition();
      entity.setLocalPosition(axis === 'x' ? value : x, axis === 'y' ? value : y, z);
    },
  };
}

install(ElementComponent.prototype, {
  doColor(end, duration) {
    return rgb(this, 'color', end, duration);
  },
  doBlendableColor(end, duration) {
    return blendableRgb(this, 'color', end, duration);
  },
  doFade(end, duration) {
    return animateKey(this, 'opacity', end, duration);
  },
  doAnchorPos(end, duration) {
    const { entity } = this;
    const access = {
      get: () => new Vec2(entity.getLocalPosition().x, entity.getLocalPosition().y),
      set: ({ x, y }: Vec2) => entity.setLocalPosition(x, y, entity.getLocalPosition().z),
    };
    return animate(this, access, end, duration);
  },
  doAnchorPosX(end, duration) {
    return animate(this, anchorPosition(this, 'x'), end, duration);
  },
  doAnchorPosY(end, duration) {
    return animate(this, anchorPosition(this, 'y'), end, duration);
  },
  doSize(end, duration) {
    return size(this, end, duration);
  },
  doWidth(end, duration) {
    return animateKey(this, 'width', end, duration);
  },
  doHeight(end, duration) {
    return animateKey(this, 'height', end, duration);
  },
  doAnchor(end, duration) {
    return animateKey(this, 'anchor', end, duration);
  },
  doPivot(end, duration) {
    return animateKey(this, 'pivot', end, duration);
  },
  doMargin(end, duration) {
    return animateKey(this, 'margin', end, duration);
  },
  doFontSize(end, duration) {
    return animateKey(this, 'fontSize', end, duration);
  },
  doOutlineColor(end, duration) {
    return animateKey(this, 'outlineColor', end, duration);
  },
  doOutlineThickness(end, duration) {
    return animateKey(this, 'outlineThickness', end, duration);
  },
  doText(end, duration, { scramble = ScrambleMode.None, append = false } = {}) {
    const characters = [...(scrambles[scramble] ?? scramble)];
    const random = (): string => characters[Math.floor(Math.random() * characters.length)]!;
    const hidden = characters.length > 0 ? random : undefined;
    const type: ValueType<string> = {
      ...valueType(''),
      blend(start, text, share) {
        if (!append) return typeText(start, text, share, hidden);
        return start + typeText('', text.slice(start.length), share, hidden);
      },
    };
    const access = {
      type,
      get: () => this.text ?? '',
      set: (text: string) => setText(this, text),
    };
    return animate(this, access, append ? () => (this.text ?? '') + end : end, duration).setEase(
      Ease.Linear,
    );
  },
  doCounter(from, to, duration, format = (value) => Math.round(value).toLocaleString('en-US')) {
    const access = { get: () => from, set: (value: number) => setText(this, format(value)) };
    return animate(this, access, to, duration);
  },
} satisfies Methods<ElementTweens, ElementComponent>);

install(SpriteComponent.prototype, {
  doColor(end, duration) {
    return rgb(this, 'color', end, duration);
  },
  doBlendableColor(end, duration) {
    return blendableRgb(this, 'color', end, duration);
  },
  doFade(end, duration) {
    return animateKey(this, 'opacity', end, duration);
  },
  doSize(end, duration) {
    return size(this, end, duration);
  },
} satisfies Methods<SpriteTweens, SpriteComponent>);

const sound: Methods<SoundTweens, SoundSlot> = {
  doFade(end, duration) {
    return animateKey(this, 'volume', end, duration);
  },
  doPitch(end, duration) {
    return animateKey(this, 'pitch', end, duration);
  },
};
for (const type of [SoundComponent, SoundSlot, SoundInstance]) install(type.prototype, sound);

install(AnimComponent.prototype, {
  doSpeed(end, duration) {
    return animateKey(this, 'speed', end, duration);
  },
  doFloat(name, end, duration) {
    const access = {
      get: () => this.getFloat(name),
      set: (value: number) => this.setFloat(name, value),
    };
    return animate(this, access, end, duration);
  },
} satisfies Methods<AnimTweens, AnimComponent>);

install(AnimComponentLayer.prototype, {
  doWeight(end, duration) {
    return animateKey(this, 'weight', end, duration);
  },
} satisfies Methods<AnimLayerTweens, AnimComponentLayer>);

function scrollAxis(view: ScrollViewComponent, axis: 'x' | 'y') {
  return {
    get: () => view.scroll[axis],
    set(value: number) {
      const { x, y } = view.scroll;
      view.scroll = axis === 'x' ? new Vec2(value, y) : new Vec2(x, value);
    },
  };
}

install(ScrollViewComponent.prototype, {
  doScroll(end, duration) {
    return animateKey(this, 'scroll', end, duration);
  },
  doScrollX(end, duration) {
    return animate(this, scrollAxis(this, 'x'), end, duration);
  },
  doScrollY(end, duration) {
    return animate(this, scrollAxis(this, 'y'), end, duration);
  },
} satisfies Methods<ScrollViewTweens, ScrollViewComponent>);

install(ScrollbarComponent.prototype, {
  doValue(end, duration) {
    return animateKey(this, 'value', end, duration);
  },
} satisfies Methods<ScrollbarTweens, ScrollbarComponent>);

install(LayoutGroupComponent.prototype, {
  doSpacing(end, duration) {
    return animateKey(this, 'spacing', end, duration);
  },
  doPadding(end, duration) {
    return animateKey(this, 'padding', end, duration);
  },
} satisfies Methods<LayoutGroupTweens, LayoutGroupComponent>);

type HasParameters = {
  getParameter(name: string): unknown;
  setParameter(name: string, value: number): void;
};
const parameters: Methods<ShaderParameterTweens, HasParameters> = {
  doFloat(name, end, duration) {
    const access = {
      get: () => Number((this.getParameter(name) as { data?: number } | undefined)?.data ?? 0),
      set: (value: number) => this.setParameter(name, value),
    };
    return animate(this, access, end, duration);
  },
};
for (const type of [Material, MeshInstance]) install(type.prototype, parameters);

/** A property of a material, which has to be told that it changed. */
function ofMaterial<K extends Keys<StandardMaterial, number | Vec2 | Color>>(
  material: StandardMaterial,
  key: K,
  end: StandardMaterial[K],
  duration: number,
) {
  const after = (): void => material.update();
  return animateKey(material, key, end as never, duration, { after });
}

install(StandardMaterial.prototype, {
  doColor(end, duration) {
    return rgb(this, 'diffuse', end, duration, () => this.update());
  },
  doBlendableColor(end, duration) {
    return blendableRgb(this, 'diffuse', end, duration, () => this.update());
  },
  doFade(end, duration) {
    return ofMaterial(this, 'opacity', end, duration);
  },
  doEmissive(end, duration) {
    return rgb(this, 'emissive', end, duration, () => this.update());
  },
  doEmissiveIntensity(end, duration) {
    return ofMaterial(this, 'emissiveIntensity', end, duration);
  },
  doGloss(end, duration) {
    return ofMaterial(this, 'gloss', end, duration);
  },
  doMetalness(end, duration) {
    return ofMaterial(this, 'metalness', end, duration);
  },
  doOffset(end, duration) {
    return ofMaterial(this, 'diffuseMapOffset', end, duration);
  },
  doTiling(end, duration) {
    return ofMaterial(this, 'diffuseMapTiling', end, duration);
  },
} satisfies Methods<StandardMaterialTweens, StandardMaterial>);

install(AppBase.prototype, {
  doTimeScale(end, duration) {
    return animateKey(this, 'timeScale', end, duration).setUpdate(true);
  },
} satisfies Methods<AppTweens, AppBase>);
