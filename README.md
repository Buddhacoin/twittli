# <img src="orb.svg" width="46" alt=""> Twittli · River Valley

Build with blocks, explore the hills and show a voxel companion how to repeat a structure. This repository contains the browser client and a single-player sandbox for trying changes.

[Play Twittli](https://twittli.com/) · [Twittli training code](https://github.com/Buddhacoin/vs-cursor/blob/main/src/dialogue.mjs)

In the shared world, open **Menu → Pet → Train Twittli** to teach your pet which material comes next. Personal training runs on the live server. The local sandbox only replays structures.

## Local preview

Use Node.js 22 or newer and a browser with WebGL enabled. Three.js is bundled, so no dependency installation is needed.

```sh
node dev-server.mjs
```

Open [the English preview](http://127.0.0.1:8787/) or [the Russian preview](http://127.0.0.1:8787/?lang=ru). Stop the server with Ctrl+C.

The server listens on loopback only. It supplies a local mock for the shop script and starts a temporary builder in each tab. Reloading clears all changes. The preview has no payments, live accounts or connection to the shared world.

## Try a change

- Move with WASD or the joystick, drag to look around and jump with Space or the on-screen arrow.
- Select a material, tap or click to aim and press E or the action button to build a small structure, then use the pet controls to demonstrate and repeat a pattern.
- Run the physics checks with `node --test physics.test.mjs`.

See [Contributing](CONTRIBUTING.md) to suggest improvements. The bundled Three.js distribution includes its [MIT license](vendor/LICENSE).
