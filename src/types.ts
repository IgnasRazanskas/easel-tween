/** How a tween with more than one loop repeats. The values are their names. */
export const LoopType = {
  /** Each loop starts again from the start. */
  Restart: 'Restart',
  /** Every second loop plays backwards. */
  Yoyo: 'Yoyo',
  /** Each loop continues from where the last one ended: `A` to `B`, then `B` to `B + (B - A)`… */
  Incremental: 'Incremental',
} as const;
export type LoopType = (typeof LoopType)[keyof typeof LoopType];

/** When in a frame a tween moves. The values are their names. */
export const UpdateType = {
  /** After the `update` of all scripts, and before physics. */
  Normal: 'Normal',
  /** After the `postUpdate` of all scripts, for example for a camera that follows something. */
  Late: 'Late',
  /** On each `physics:step` of Easel's physics (60 per second). Use it for kinematic bodies. */
  Fixed: 'Fixed',
  /** Only when you call `tween.manualUpdate`. */
  Manual: 'Manual',
} as const;
export type UpdateType = (typeof UpdateType)[keyof typeof UpdateType];

/** How a rotation gets to its end. The values are their names. */
export const RotateMode = {
  /** The shortest way, never more than 180 degrees. */
  Fast: 'Fast',
  /** Turns by the numbers as they are, so 720 makes two turns. */
  FastBeyond360: 'FastBeyond360',
  /** Adds the angles to the current rotation, around the axes of the world. */
  WorldAxisAdd: 'WorldAxisAdd',
  /** Adds the angles to the current rotation, around the object's own axes. */
  LocalAxisAdd: 'LocalAxisAdd',
} as const;
export type RotateMode = (typeof RotateMode)[keyof typeof RotateMode];

/** The shape of the way through the points of a path. The values are their names. */
export const PathType = {
  /** Straight lines between the points. */
  Linear: 'Linear',
  /** A smooth curve that goes through all points. */
  CatmullRom: 'CatmullRom',
  /**
   * Bézier curves. The points come in groups of three: the point to go to, the control point of
   * the point before it, and the control point of the point itself.
   */
  CubicBezier: 'CubicBezier',
} as const;
export type PathType = (typeof PathType)[keyof typeof PathType];

/** Which direction shakes take. The values are their names. */
export const ShakeRandomness = {
  /** Any direction. */
  Full: 'Full',
  /** More even, for a softer shake. */
  Harmonic: 'Harmonic',
} as const;
export type ShakeRandomness = (typeof ShakeRandomness)[keyof typeof ShakeRandomness];

/** What the part of a text that is not typed yet looks like. The values are their names. */
export const ScrambleMode = {
  /** It is not there. */
  None: 'None',
  /** Random letters and digits. */
  All: 'All',
  /** Random capital letters. */
  Uppercase: 'Uppercase',
  /** Random small letters. */
  Lowercase: 'Lowercase',
  /** Random digits. */
  Numerals: 'Numerals',
} as const;
export type ScrambleMode = (typeof ScrambleMode)[keyof typeof ScrambleMode];

/** What a tween does when the entity it is linked to changes. The values are their names. */
export const LinkBehaviour = {
  /** Nothing but being killed when the entity is destroyed, as with all of these. */
  KillOnDestroy: 'KillOnDestroy',
  /** Killed when the entity is disabled. */
  KillOnDisable: 'KillOnDisable',
  /** Completed when the entity is disabled. */
  CompleteOnDisable: 'CompleteOnDisable',
  /** Rewound and paused when the entity is disabled. */
  RewindOnDisable: 'RewindOnDisable',
  /** Paused when the entity is disabled. */
  PauseOnDisable: 'PauseOnDisable',
  /** Paused while the entity is disabled. */
  PauseOnDisablePlayOnEnable: 'PauseOnDisablePlayOnEnable',
  /** Paused when the entity is disabled, and played from the start when it is enabled. */
  PauseOnDisableRestartOnEnable: 'PauseOnDisableRestartOnEnable',
  /** Played when the entity is enabled. */
  PlayOnEnable: 'PlayOnEnable',
  /** Played from the start when the entity is enabled. */
  RestartOnEnable: 'RestartOnEnable',
} as const;
export type LinkBehaviour = (typeof LinkBehaviour)[keyof typeof LinkBehaviour];

/** Which new tweens play by themselves. The values are their names. */
export const AutoPlay = {
  All: 'All',
  None: 'None',
  Tweeners: 'Tweeners',
  Sequences: 'Sequences',
} as const;
export type AutoPlay = (typeof AutoPlay)[keyof typeof AutoPlay];
