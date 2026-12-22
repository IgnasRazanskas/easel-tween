/** How a tween with more than one loop repeats. The values are their names. */
export declare const LoopType: {
    /** Each loop starts again from the start. */
    readonly Restart: "Restart";
    /** Every second loop plays backwards. */
    readonly Yoyo: "Yoyo";
    /** Each loop continues from where the last one ended: `A` to `B`, then `B` to `B + (B - A)`… */
    readonly Incremental: "Incremental";
};
export type LoopType = (typeof LoopType)[keyof typeof LoopType];
/** When in a frame a tween moves. The values are their names. */
export declare const UpdateType: {
    /** After the `update` of all scripts, and before physics. */
    readonly Normal: "Normal";
    /** After the `postUpdate` of all scripts, for example for a camera that follows something. */
    readonly Late: "Late";
    /** On each `physics:step` of Easel's physics (60 per second). Use it for kinematic bodies. */
    readonly Fixed: "Fixed";
    /** Only when you call `tween.manualUpdate`. */
    readonly Manual: "Manual";
};
export type UpdateType = (typeof UpdateType)[keyof typeof UpdateType];
/** How a rotation gets to its end. The values are their names. */
export declare const RotateMode: {
    /** The shortest way, never more than 180 degrees. */
    readonly Fast: "Fast";
    /** Turns by the numbers as they are, so 720 makes two turns. */
    readonly FastBeyond360: "FastBeyond360";
    /** Adds the angles to the current rotation, around the axes of the world. */
    readonly WorldAxisAdd: "WorldAxisAdd";
    /** Adds the angles to the current rotation, around the object's own axes. */
    readonly LocalAxisAdd: "LocalAxisAdd";
};
export type RotateMode = (typeof RotateMode)[keyof typeof RotateMode];
/** The shape of the way through the points of a path. The values are their names. */
export declare const PathType: {
    /** Straight lines between the points. */
    readonly Linear: "Linear";
    /** A smooth curve that goes through all points. */
    readonly CatmullRom: "CatmullRom";
    /**
     * Bézier curves. The points come in groups of three: the point to go to, the control point of
     * the point before it, and the control point of the point itself.
     */
    readonly CubicBezier: "CubicBezier";
};
export type PathType = (typeof PathType)[keyof typeof PathType];
/** Which direction shakes take. The values are their names. */
export declare const ShakeRandomness: {
    /** Any direction. */
    readonly Full: "Full";
    /** More even, for a softer shake. */
    readonly Harmonic: "Harmonic";
};
export type ShakeRandomness = (typeof ShakeRandomness)[keyof typeof ShakeRandomness];
/** What the part of a text that is not typed yet looks like. The values are their names. */
export declare const ScrambleMode: {
    /** It is not there. */
    readonly None: "None";
    /** Random letters and digits. */
    readonly All: "All";
    /** Random capital letters. */
    readonly Uppercase: "Uppercase";
    /** Random small letters. */
    readonly Lowercase: "Lowercase";
    /** Random digits. */
    readonly Numerals: "Numerals";
};
export type ScrambleMode = (typeof ScrambleMode)[keyof typeof ScrambleMode];
/** What a tween does when the entity it is linked to changes. The values are their names. */
export declare const LinkBehaviour: {
    /** Nothing but being killed when the entity is destroyed, as with all of these. */
    readonly KillOnDestroy: "KillOnDestroy";
    /** Killed when the entity is disabled. */
    readonly KillOnDisable: "KillOnDisable";
    /** Completed when the entity is disabled. */
    readonly CompleteOnDisable: "CompleteOnDisable";
    /** Rewound and paused when the entity is disabled. */
    readonly RewindOnDisable: "RewindOnDisable";
    /** Paused when the entity is disabled. */
    readonly PauseOnDisable: "PauseOnDisable";
    /** Paused while the entity is disabled. */
    readonly PauseOnDisablePlayOnEnable: "PauseOnDisablePlayOnEnable";
    /** Paused when the entity is disabled, and played from the start when it is enabled. */
    readonly PauseOnDisableRestartOnEnable: "PauseOnDisableRestartOnEnable";
    /** Played when the entity is enabled. */
    readonly PlayOnEnable: "PlayOnEnable";
    /** Played from the start when the entity is enabled. */
    readonly RestartOnEnable: "RestartOnEnable";
};
export type LinkBehaviour = (typeof LinkBehaviour)[keyof typeof LinkBehaviour];
/** Which new tweens play by themselves. The values are their names. */
export declare const AutoPlay: {
    readonly All: "All";
    readonly None: "None";
    readonly Tweeners: "Tweeners";
    readonly Sequences: "Sequences";
};
export type AutoPlay = (typeof AutoPlay)[keyof typeof AutoPlay];
