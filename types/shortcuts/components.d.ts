import { Color, Vec2, Vec3, type Vec4 } from 'playcanvas';
import type { Motion, Tweener } from '../tweener';
import { ScrambleMode } from '../types';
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
    doShakePosition(duration: number, strength?: number | Vec3, vibrato?: number, randomness?: number, fadeOut?: boolean): Motion;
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
    doCounter(from: number, to: number, duration: number, format?: (value: number) => string): Tweener<number>;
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
    interface CameraComponent extends CameraTweens {
    }
    interface LightComponent extends LightTweens {
    }
    interface ElementComponent extends ElementTweens {
    }
    interface SpriteComponent extends SpriteTweens {
    }
    interface SoundComponent extends SoundTweens {
    }
    interface SoundSlot extends SoundTweens {
    }
    interface SoundInstance extends SoundTweens {
    }
    interface AnimComponent extends AnimTweens {
    }
    interface AnimComponentLayer extends AnimLayerTweens {
    }
    interface ScrollViewComponent extends ScrollViewTweens {
    }
    interface ScrollbarComponent extends ScrollbarTweens {
    }
    interface LayoutGroupComponent extends LayoutGroupTweens {
    }
    interface Material extends ShaderParameterTweens {
    }
    interface MeshInstance extends ShaderParameterTweens {
    }
    interface StandardMaterial extends StandardMaterialTweens {
    }
    interface AppBase extends AppTweens {
    }
}
