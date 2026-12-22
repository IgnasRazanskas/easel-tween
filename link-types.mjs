#!/usr/bin/env node
/*
 * Gives the code editor autocomplete and documentation for this package in a game:
 *
 *   node path/to/tween/link-types.mjs [path/to/game] [name in code]
 *
 * It copies the types to node_modules/@types/<name> of the game, next to those of PlayCanvas that
 * Easel puts there. Nothing in them is part of the game. Run it again after `npm install` in the
 * game, which removes them, and after an update of this package.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const game = resolve(process.argv[2] ?? '.');
const name = process.argv[3] ?? 'tween';

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!/^[a-z][a-z0-9_-]*$/.test(name)) stop(`"${name}" is not the name of an Easel package.`);
if (!existsSync(join(game, 'package.json')) || !existsSync(join(game, 'src'))) {
  stop(`${game} is not the folder of a game. Give it as the first argument.`);
}
const folder = join(game, 'node_modules/@types', name);
const manifest = join(folder, 'package.json');
if (existsSync(folder)) {
  const isOurs = existsSync(manifest) && JSON.parse(readFileSync(manifest, 'utf8')).easelPackage;
  if (!isOurs) stop(`${folder} exists and was not made by this command, so it was left alone.`);
  rmSync(folder, { recursive: true });
}
mkdirSync(folder, { recursive: true });
cpSync(join(root, 'types'), join(folder, 'types'), { recursive: true });
cpSync(join(root, 'index.d.ts'), join(folder, 'index.d.ts'));
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const info = { name: `@types/${name}`, version, types: 'index.d.ts', easelPackage: true };
writeFileSync(manifest, `${JSON.stringify(info, null, 2)}\n`);
console.log(`Autocomplete for '${name}' is ready in ${game}.`);
console.log('If your code editor was open, restart its TypeScript server.');
