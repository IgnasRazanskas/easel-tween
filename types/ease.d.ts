import type { Curve } from 'playcanvas';
/**
 * How a tween accelerates and slows down. `In` starts slowly, `Out` ends slowly, and `InOut` does
 * both. See https://easings.net for what they look like.
 *
 * The values are their names, so `setEase('OutBounce')` works too.
 */
export declare const Ease: {
    /** The same speed from start to end. */
    readonly Linear: "Linear";
    /** Starts slowly, along a sine wave. The gentlest curve. */
    readonly InSine: "InSine";
    /** Ends slowly, along a sine wave. */
    readonly OutSine: "OutSine";
    /** Starts and ends slowly, along a sine wave. */
    readonly InOutSine: "InOutSine";
    /** Starts slowly (power of 2). */
    readonly InQuad: "InQuad";
    /** Ends slowly (power of 2). The default. */
    readonly OutQuad: "OutQuad";
    /** Starts and ends slowly (power of 2). */
    readonly InOutQuad: "InOutQuad";
    /** Starts slowly (power of 3). */
    readonly InCubic: "InCubic";
    /** Ends slowly (power of 3). */
    readonly OutCubic: "OutCubic";
    /** Starts and ends slowly (power of 3). */
    readonly InOutCubic: "InOutCubic";
    /** Starts slowly (power of 4). */
    readonly InQuart: "InQuart";
    /** Ends slowly (power of 4). */
    readonly OutQuart: "OutQuart";
    /** Starts and ends slowly (power of 4). */
    readonly InOutQuart: "InOutQuart";
    /** Starts slowly (power of 5). */
    readonly InQuint: "InQuint";
    /** Ends slowly (power of 5). */
    readonly OutQuint: "OutQuint";
    /** Starts and ends slowly (power of 5). */
    readonly InOutQuint: "InOutQuint";
    /** Almost still at first, then very fast. */
    readonly InExpo: "InExpo";
    /** Very fast at first, then almost still. */
    readonly OutExpo: "OutExpo";
    /** Almost still at both ends, very fast halfway. */
    readonly InOutExpo: "InOutExpo";
    /** Starts slowly, along a quarter circle. */
    readonly InCirc: "InCirc";
    /** Ends slowly, along a quarter circle. */
    readonly OutCirc: "OutCirc";
    /** Starts and ends slowly, along quarter circles. */
    readonly InOutCirc: "InOutCirc";
    /** Swings around the start like a spring before it goes. Uses amplitude and period. */
    readonly InElastic: "InElastic";
    /** Swings around the end like a spring. Uses amplitude and period. */
    readonly OutElastic: "OutElastic";
    /** Swings around both ends. Uses amplitude and period. */
    readonly InOutElastic: "InOutElastic";
    /** Moves back a little before it goes. Uses overshoot. */
    readonly InBack: "InBack";
    /** Goes a little too far, then back to the end. Uses overshoot. */
    readonly OutBack: "OutBack";
    /** Goes too far at both ends. Uses overshoot. */
    readonly InOutBack: "InOutBack";
    /** Bounces off the start with growing jumps. */
    readonly InBounce: "InBounce";
    /** Bounces on the end like a dropped ball. */
    readonly OutBounce: "OutBounce";
    /** Bounces at both ends. */
    readonly InOutBounce: "InOutBounce";
    /**
     * Goes back and forth between the start and the end. The overshoot is how many times: an even
     * number finishes at the start, an odd one at the end. The period, from -1 to 1, is how much the
     * flashes weaken towards the end (above 0) or begin weak (below 0).
     */
    readonly Flash: "Flash";
    /** {@link Ease.Flash} that gets faster. */
    readonly InFlash: "InFlash";
    /** {@link Ease.Flash} that gets slower. */
    readonly OutFlash: "OutFlash";
    /** {@link Ease.Flash} that is fastest halfway. */
    readonly InOutFlash: "InOutFlash";
};
export type Ease = (typeof Ease)[keyof typeof Ease];
/**
 * A custom ease. Gets the share of the time that has passed, from 0 to 1, and returns the share of
 * the way to be at. That may be below 0 or above 1.
 */
export type EaseFunction = (time: number) => number;
/** Anything `setEase` takes: a name from {@link Ease}, a PlayCanvas `Curve`, or a function. */
export type EaseInput = Ease | Curve | EaseFunction;
type Shape = (t: number, overshoot: number, period: number) => number;
export declare function isFlash(ease: EaseInput): boolean;
/** Turns what the user gave into a function of time and the two parameters. */
export declare function resolveEase(ease: EaseInput): Shape;
/**
 * An ease that moves in visible steps, like stop motion.
 * @param count How many steps the tween has.
 * @param ease The curve the steps are on.
 * @example
 * this.entity.doMoveX(5, 2).setEase(steps(8, Ease.InOutQuad));
 */
export declare function steps(count: number, ease?: EaseInput): EaseFunction;
export {};
