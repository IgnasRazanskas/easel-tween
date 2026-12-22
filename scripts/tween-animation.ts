import {
  BLEND_NONE,
  BLEND_NORMAL,
  Color,
  Curve,
  type Entity,
  type Material,
  Script,
  StandardMaterial,
  Vec3,
} from 'playcanvas';
import {
  Ease,
  LoopType,
  RotateMode,
  type Sequence,
  type Tween,
  tween,
  UpdateType,
} from '../index.js';

/** What a step animates. */
export enum TweenKind {
  Move = 'move',
  LocalMove = 'localMove',
  Rotate = 'rotate',
  LocalRotate = 'localRotate',
  Scale = 'scale',
  Jump = 'jump',
  LookAt = 'lookAt',
  Path = 'path',
  Color = 'color',
  Fade = 'fade',
  Text = 'text',
  Volume = 'volume',
  CameraFov = 'cameraFov',
  LightIntensity = 'lightIntensity',
  PunchPosition = 'punchPosition',
  PunchRotation = 'punchRotation',
  PunchScale = 'punchScale',
  ShakePosition = 'shakePosition',
  ShakeRotation = 'shakeRotation',
  ShakeScale = 'shakeScale',
  Wait = 'wait',
}

/** When a step begins. */
export enum StepOrder {
  AfterPrevious = 'after',
  WithPrevious = 'with',
}

/**
 * One tween of the animation.
 * @interface
 */
export class TweenStep {
  /** What to animate. Color and fade work on a UI element, sprite, light or the materials of a mesh. */
  kind = TweenKind.Move;
  /** Whether it begins after the step before it, or together with it. */
  order = StepOrder.AfterPrevious;
  /**
   * The object to animate. Without one, it is the object this component is on.
   * @visibleif {kind !== 'wait'}
   */
  target: Entity | null = null;
  /**
   * Where to go: a position, angles in degrees or a scale. For punches and shakes, how strong.
   * @title End
   * @visibleif {kind === 'move' || kind === 'localMove' || kind === 'rotate' || kind === 'localRotate' || kind === 'scale' || kind === 'jump' || kind === 'punchPosition' || kind === 'punchRotation' || kind === 'punchScale' || kind === 'shakePosition' || kind === 'shakeRotation' || kind === 'shakeScale'}
   */
  end = new Vec3();
  /**
   * The color to change to.
   * @visibleif {kind === 'color'}
   */
  color = new Color(1, 1, 1);
  /**
   * The number to go to: an opacity, a volume, degrees for the camera or a brightness.
   * @visibleif {kind === 'fade' || kind === 'volume' || kind === 'cameraFov' || kind === 'lightIntensity'}
   */
  value = 0;
  /**
   * The text to type.
   * @visibleif {kind === 'text'}
   */
  text = '';
  /**
   * The object to turn to.
   * @visibleif {kind === 'lookAt'}
   */
  lookAt: Entity | null = null;
  /**
   * Objects to move through, in this order.
   * @visibleif {kind === 'path'}
   */
  points: Entity[] = [];
  /**
   * Whether the path goes back to where it began.
   * @visibleif {kind === 'path'}
   */
  closed = false;
  /**
   * How high each jump is.
   * @visibleif {kind === 'jump'}
   */
  power = 1;
  /**
   * How many jumps.
   * @range [1]
   * @step 1
   * @visibleif {kind === 'jump'}
   */
  jumps = 1;
  /**
   * Seconds.
   * @range [0]
   * @step 0.05
   */
  duration = 1;
  /**
   * Seconds before the step begins.
   * @range [0]
   * @step 0.05
   */
  delay = 0;
  /**
   * How it accelerates and slows down.
   * @type {Ease}
   * @visibleif {kind !== 'wait' && !useCurve}
   */
  ease: Ease = Ease.OutQuad;
  /**
   * Whether to draw the ease as a curve instead.
   * @visibleif {kind !== 'wait'}
   */
  useCurve = false;
  /**
   * The share of the way over the share of the time, both from 0 to 1.
   * @visibleif {useCurve && kind !== 'wait'}
   */
  curve = new Curve([0, 0, 1, 1]);
  /**
   * Whether the end is added to where it starts.
   * @visibleif {kind === 'move' || kind === 'localMove' || kind === 'rotate' || kind === 'localRotate' || kind === 'scale'}
   */
  relative = false;
  /**
   * Whether it goes from the end to where it is now, for things that appear.
   * @visibleif {kind === 'move' || kind === 'localMove' || kind === 'rotate' || kind === 'localRotate' || kind === 'scale' || kind === 'color' || kind === 'fade' || kind === 'text' || kind === 'volume' || kind === 'cameraFov' || kind === 'lightIntensity'}
   */
  from = false;
}

/**
 * Plays tweens that are set up in the Inspector, without code.
 *
 * Other scripts can control it: `this.entity.script.tweenAnimation.play()`. It fires
 * `tween:start`, `tween:step`, `tween:complete` and `tween:rewind` on its entity.
 */
export class TweenAnimation extends Script {
  static override scriptName = 'tweenAnimation';

  /**
   * What happens, step by step.
   * @attribute
   */
  steps: TweenStep[] = [];

  /**
   * Whether it plays by itself when the object is there. Otherwise a script calls play().
   * @attribute
   */
  autoPlay = true;

  /**
   * Seconds before it begins.
   * @attribute
   * @range [0]
   * @step 0.05
   */
  delay = 0;

  /**
   * How many times it plays. -1 repeats it forever.
   * @attribute
   * @range [-1]
   * @step 1
   */
  loops = 1;

  /**
   * How it repeats.
   * @attribute
   * @type {LoopType}
   * @enabledif {loops !== 1}
   */
  loopType: LoopType = LoopType.Restart;

  /**
   * How fast it plays. 2 is twice as fast.
   * @attribute
   * @range [0]
   * @step 0.1
   */
  speed = 1;

  /**
   * When in a frame it moves. Fixed is for kinematic physics bodies.
   * @attribute
   * @type {UpdateType}
   */
  updateType: UpdateType = UpdateType.Normal;

  /**
   * Whether it goes on when the time scale of the app is 0, for example for a pause menu.
   * @attribute
   */
  ignoreTimeScale = false;

  /**
   * Whether it pauses while the object or this component is disabled.
   * @attribute
   */
  pauseWhenDisabled = true;

  /**
   * A name to control it by from code, such as tween.play('intro').
   * @attribute
   * @placeholder None
   */
  tweenId = '';

  /** The tween, once it was made. Kept when it completes, so it can be played again. */
  sequence: Sequence | undefined;

  private wasPlaying = false;

  initialize(): void {
    this.on('disable', () => {
      this.wasPlaying = this.pauseWhenDisabled && !!this.sequence?.isPlaying;
      if (this.wasPlaying) this.sequence?.pause();
    });
    this.on('enable', () => {
      if (this.wasPlaying) this.sequence?.play();
      this.wasPlaying = false;
    });
    this.on('destroy', () => this.kill());
    if (this.autoPlay) this.play();
  }

  /** Plays, or goes on after a pause. Plays from the start if it was complete. */
  play(): void {
    const sequence = this.build();
    if (sequence.isComplete) sequence.restart();
    else sequence.playForward();
  }

  /** Plays from the start. */
  restart(): void {
    this.build().restart();
  }

  /** Plays back to the start. */
  playBackwards(): void {
    this.build().playBackwards();
  }

  /** Stops where it is. */
  pause(): void {
    this.sequence?.pause();
  }

  /** Goes back to the start at once, and pauses. */
  rewind(): void {
    this.sequence?.rewind();
  }

  /** Goes to the end at once. */
  complete(): void {
    this.build().complete(true);
  }

  /** Forgets the tween. The next play() makes it again, from where the object is then. */
  kill(): void {
    this.sequence?.kill();
    this.sequence = undefined;
  }

  /** The tween of all steps. Made on first use. */
  build(): Sequence {
    if (this.sequence?.isActive) return this.sequence;
    const sequence = tween.sequence().pause();
    for (const given of this.steps) {
      const step = withDefaults(given);
      const made = step.kind === TweenKind.Wait ? undefined : this.makeStep(step);
      const parts = made ?? [tween.sequence().appendInterval(step.duration)];
      parts.forEach((part, i) => {
        part.setDelay(step.delay);
        if (i > 0 || step.order === StepOrder.WithPrevious) sequence.join(part);
        else sequence.append(part);
      });
    }
    sequence
      .setDelay(this.delay)
      .setLoops(this.loops, this.loopType)
      .setUpdate(this.updateType, this.ignoreTimeScale)
      .setTimeScale(this.speed)
      .setAutoKill(false)
      .setTarget(this)
      .setLink(this.entity)
      .onStart(() => this.entity.fire('tween:start', this))
      .onStepComplete(() => this.entity.fire('tween:step', this))
      .onComplete(() => this.entity.fire('tween:complete', this))
      .onRewind(() => this.entity.fire('tween:rewind', this));
    if (this.tweenId) sequence.setId(this.tweenId);
    this.sequence = sequence;
    return sequence;
  }

  /** The tweens of one step. More than one for an object with several materials. */
  private makeStep(step: TweenStep): Tween[] {
    const { kind, duration, end } = step;
    const node = step.target ?? this.entity;
    const tweens = this.tweensOf(step, node, end, duration).filter((item) => item !== undefined);
    if (tweens.length === 0) {
      console.warn(`Tween Animation: "${node.name}" has nothing to animate for "${kind}".`);
    }
    for (const item of tweens) {
      if ('setEase' in item && !/^(punch|shake)/.test(kind)) {
        item.setEase(step.useCurve ? step.curve : step.ease);
      }
      if ('from' in item) {
        if (step.relative) item.setRelative();
        if (step.from) item.from();
      }
    }
    return tweens;
  }

  private tweensOf(step: TweenStep, node: Entity, end: Vec3, duration: number) {
    switch (step.kind) {
      case TweenKind.LocalMove:
        return [node.doLocalMove(end, duration)];
      case TweenKind.Rotate:
        return [node.doRotate(end, duration, modeOf(step, RotateMode.WorldAxisAdd))];
      case TweenKind.LocalRotate:
        return [node.doLocalRotate(end, duration, modeOf(step, RotateMode.LocalAxisAdd))];
      case TweenKind.Scale:
        return [node.doScale(end, duration)];
      case TweenKind.Jump:
        return [node.doJump(end, step.power, step.jumps, duration)];
      case TweenKind.LookAt:
        return step.lookAt ? [node.doLookAt(step.lookAt, duration)] : [];
      case TweenKind.Path: {
        const points = step.points.filter(Boolean).map((point) => point.getPosition());
        return points.length ? [node.doPath(points, duration, { closed: step.closed })] : [];
      }
      case TweenKind.Color:
        return colorTweens(node, step.color, duration);
      case TweenKind.Fade:
        return fadeTweens(node, step.value, duration);
      case TweenKind.Text:
        return [node.element?.doText(step.text, duration)];
      case TweenKind.Volume:
        return [node.sound?.doFade(step.value, duration)];
      case TweenKind.CameraFov:
        return [node.camera?.doFov(step.value, duration)];
      case TweenKind.LightIntensity:
        return [node.light?.doIntensity(step.value, duration)];
      case TweenKind.PunchPosition:
        return [node.doPunchPosition(end, duration)];
      case TweenKind.PunchRotation:
        return [node.doPunchRotation(end, duration)];
      case TweenKind.PunchScale:
        return [node.doPunchScale(end, duration)];
      case TweenKind.ShakePosition:
        return [node.doShakePosition(duration, end)];
      case TweenKind.ShakeRotation:
        return [node.doShakeRotation(duration, end)];
      case TweenKind.ShakeScale:
        return [node.doShakeScale(duration, end)];
      default:
        return [node.doMove(end, duration)];
    }
  }
}

/** A scene that was written by hand can leave fields out. The engine makes those undefined. */
function withDefaults(given: Partial<TweenStep>): TweenStep {
  const known = Object.entries(given).filter(([, value]) => value !== undefined && value !== null);
  return { ...new TweenStep(), ...Object.fromEntries(known) };
}

/** Relative turns can be more than half a turn, which the shortest way would not make. */
function modeOf(step: TweenStep, added: RotateMode): RotateMode {
  return step.relative ? added : RotateMode.Fast;
}

function colorTweens(node: Entity, color: Color, duration: number) {
  if (node.element) return [node.element.doColor(color, duration)];
  if (node.sprite) return [node.sprite.doColor(color, duration)];
  if (node.light) return [node.light.doColor(color, duration)];
  return materialsOf(node).map((material) => material.doColor(color, duration));
}

function fadeTweens(node: Entity, opacity: number, duration: number) {
  if (node.element) return [node.element.doFade(opacity, duration)];
  if (node.sprite) return [node.sprite.doFade(opacity, duration)];
  return materialsOf(node).map((material) => {
    // Without blending, the opacity would not show.
    if (material.blendType === BLEND_NONE) material.blendType = BLEND_NORMAL;
    material.update();
    return material.doFade(opacity, duration);
  });
}

const ownMaterials = new WeakSet<Material>();

/**
 * The materials of the meshes of an object, each once. Other objects can use the same ones, so it
 * gets copies of its own first.
 */
function materialsOf(node: Entity): StandardMaterial[] {
  const copies = new Map<Material, StandardMaterial>();
  for (const mesh of node.render?.meshInstances ?? []) {
    const { material } = mesh;
    if (!(material instanceof StandardMaterial)) continue;
    const own = copies.get(material) ?? (ownMaterials.has(material) ? material : material.clone());
    ownMaterials.add(own);
    copies.set(material, own);
    if (mesh.material !== own) mesh.material = own;
  }
  return [...copies.values()];
}
