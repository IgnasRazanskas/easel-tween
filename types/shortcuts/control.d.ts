/**
 * Controls the tweens that were started on this object with a `do…` method, or that have it as
 * their target. Tweens inside a sequence are controlled through the sequence.
 */
export interface TweenControls {
    /** Kills the tweens of this object. @param complete Whether they go to their end first. @returns How many there were. */
    doKill(complete?: boolean): number;
    /** Takes the tweens of this object to their end. @returns How many there were. */
    doComplete(withCallbacks?: boolean): number;
    /** Pauses the tweens of this object. @returns How many there were. */
    doPause(): number;
    /** Plays the tweens of this object. @returns How many there were. */
    doPlay(): number;
    /** Plays the tweens of this object towards their end. @returns How many there were. */
    doPlayForward(): number;
    /** Plays the tweens of this object towards their start. @returns How many there were. */
    doPlayBackwards(): number;
    /** Pauses the tweens of this object that play, and plays the others. @returns How many there were. */
    doTogglePause(): number;
    /** Turns the tweens of this object around. @returns How many there were. */
    doFlip(): number;
    /** Plays the tweens of this object from the start. @returns How many there were. */
    doRestart(includeDelay?: boolean): number;
    /** Takes the tweens of this object back to their start, and pauses them. @returns How many there were. */
    doRewind(includeDelay?: boolean): number;
    /** Plays the tweens of this object back to their start. @returns How many there were. */
    doSmoothRewind(): number;
    /** Takes the tweens of this object to a time in seconds. @returns How many there were. */
    doGoto(seconds: number, andPlay?: boolean): number;
}
declare module 'playcanvas' {
    interface GraphNode extends TweenControls {
    }
    interface Component extends TweenControls {
    }
    interface Material extends TweenControls {
    }
    interface MeshInstance extends TweenControls {
    }
    interface SoundSlot extends TweenControls {
    }
    interface SoundInstance extends TweenControls {
    }
    interface AnimComponentLayer extends TweenControls {
    }
    interface AppBase extends TweenControls {
    }
}
