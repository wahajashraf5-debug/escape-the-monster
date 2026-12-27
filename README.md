# Escape The Monster

A playable 3D endless-runner prototype built with Three.js + TypeScript + Vite.

## Requirements
- Node.js 20 or newer
- npm
- Android Studio (only for Android APK builds)

## Run on the web
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Production website build
```bash
npm run build
npm run preview
```
The production website is generated in `dist/`. Upload the contents of `dist/` to a static hosting provider.

## Android project
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio, wait for Gradle sync, then use Build > Build Bundle(s) / APK(s) > Build APK(s).

For future web changes, run `npm run build` and then `npx cap sync android`.

## Controls
- Swipe left/right: change lanes
- Swipe up: jump
- Swipe down: slide
- Desktop: Arrow keys or WASD; Space to jump
- Pause button: pause/resume

## Current prototype scope
Implemented: 3D scene, player, monster, lane movement, jump/slide, obstacle and coin spawning, collision/game over, distance, coin counter, local best score, basic mobile/desktop input, responsive canvas and Capacitor configuration.

Planned next stages: production character/monster models, full animation rigs, additional maps, character shop, missions, audio pack, daily rewards, accessibility settings and device-specific performance testing.

This is an initial playable prototype, not a finished commercial release. Test on target Android devices before publishing.
