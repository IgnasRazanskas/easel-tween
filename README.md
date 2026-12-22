# Tween

Tweens for Easel games and PlayCanvas, after
[DOTween](https://dotween.demigiant.com/) for Unity. Move, turn, scale, fade, color, shake and type
anything over time, in one line.

```js
import { Script, Vec3 } from 'playcanvas';
import { Ease, LoopType, tween } from 'tween';

export class Coin extends Script {
  static scriptName = 'coin';

  initialize() {
    this.entity.doScale(1, 0.4).from(0).setEase(Ease.OutBack);
    this.entity.doMoveY(1.5, 1).setLoops(-1, LoopType.Yoyo).setEase(Ease.InOutSine);
  }

  async collect() {
    this.entity.doKill();
    await tween
      .sequence()
      .append(this.entity.doJump(new Vec3(0, 3, 0), 1, 1, 0.5))
      .join(this.entity.doScale(0, 0.5).setEase(Ease.InBack))
      .waitForCompletion();
    this.entity.destroy();
  }
}
```

- **Methods on everything.** Type `this.entity.do` and pick: entities, cameras, lights, UI elements,
  sprites, sounds, materials and more.
- **Any value.** Numbers, text, vectors, quaternions and colors of your own objects.
- **Sequences** that nest, loop, go back and forth and call functions on the way.
- **35 eases**, PlayCanvas curves and functions of your own.
- **No code needed** for simple things: add the **Tween Animation** component in the Inspector.
- **Cleans up after itself.** Tweens end with the entity they move.
- **Small.** 12 kB compressed, and no dependencies.

## Install

1. In Easel, open **File ▸ Package Manager…**.
2. Get the package on the list: **Add from Folder…** for a folder on this computer, or
   **Add from Git…** for the address of a repository.
3. Click **Import** to link it to the open project.

That is all the game needs, in Play, `npm run dev` and `npm run build`. Import it by its name in code,
`tween`. The `do…` methods are there in every script once the package is linked, also in those that
import nothing from it.

### Autocomplete

So that your code editor completes and explains the methods, run this once with the folder of the
package and that of the game:

```sh
node path/to/tween/link-types.mjs path/to/game
```

It copies the types to `node_modules/@types/tween` of the game. Run it again after `npm install` in
the game, which removes them, and after an update of this package. If the editor was open, restart
its TypeScript server (Visual Studio Code: **TypeScript: Restart TS Server**). If you registered the
package under another name, give that name as the last argument.

An editor only knows the `do…` methods in a project where at least one file has an
`import … from 'tween'`.

## Documentation

| Page                                        | What is in it                                                |
| ------------------------------------------- | ------------------------------------------------------------ |
| [Guide](docs/guide.md)                      | How tweens work, by example: from the first one to sequences |
| [Reference](docs/reference.md)              | Every method, setting, callback and ease, with defaults      |
| [Tween Animation](docs/tween-animation.md)  | The component for the Inspector, and how it is saved         |
| [Coming from DOTween](docs/from-dotween.md) | What is called what, and what is different                   |

## Working on the package

The source is in `src/`. Easel does not look there: it uses the built `index.js`, and the components
in `scripts/`. Changes in `scripts/` need no build.

```sh
npm install
npm run build      # src/ to index.js, index.d.ts and types/
npm run check      # formatting, build, types and tests
```

Commit the built files, because Easel uses the folder as it is. To publish a version, set `version`
in `package.json`, add it to [CHANGELOG.md](CHANGELOG.md), and push a tag such as `v1.0.0`.

This package is not made by or connected to Demigiant, the makers of DOTween.
