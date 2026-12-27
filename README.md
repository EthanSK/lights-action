# Lights Action

[Get the Mac app](https://ethansk.github.io/lights-action/#setup) · [Try the music demo](https://ethansk.github.io/lights-action/) · [Try the voice demo](https://ethansk.github.io/lights-action/studio.html) · [Report a problem](https://github.com/EthanSK/lights-action/issues)

Lights Action is an independent Mac app for Philips Hue. Play music on the Mac and let the lights follow it. In Music rooms, tick one or more rooms and set each room’s intensity. Use those settings until Music stops or save them for next time. Your audio stays on the same speakers. Smooth fades, Dance adds travelling beat accents and Sharp switches immediately. Choose from 20 patterns. Smart favours patterns that fit the music and haven’t played lately. A familiar chorus can bring its pattern back. Shuffle picks a pattern for each new song. Add Microphone and AI voice lights for you and Codex. Avoid the demos and lighting effects if you’re sensitive to flashing lights.

The app requires an Apple silicon Mac with macOS 15 or later. Music and AI voice require [Soundpost](https://ethansk.github.io/soundpost/#build), a separate Mac app you build with Xcode. Enable Allow app connections in Soundpost and approve Lights Action when asked. For Philips Hue, use a Hue Bridge and compatible colour lights. See [setup and availability](https://ethansk.github.io/lights-action/#setup) and [other lighting systems](https://ethansk.github.io/lights-action/#questions).

## How the demos work

The listening room uses five illustrated fixtures, a silent preview and an optional original synth loop. Scrub the waveform, choose a pattern or compare fades with beat cuts. Intensity adjusts the colours and brightness without changing the sound. The voice studio shows a scripted conversation, individual voices and a second view of the music. The older `?embed=1` link still opens the compact studio.

Both demos start muted and respect reduced motion. Neither uses a visitor's microphone, music library or lights. The voice studio uses Three.js when available, falls back to SVG and remembers a render resolution on the device.

## Website development

Run `npm ci`, then `npm run build`. The build bundles the studio, refreshes licences, social metadata and asset references, and retains the checked-in performance in a standalone checkout. When the app’s resources are available alongside the site, it reads the bundle name and regenerates the performance using synthetic band levels, the app’s patterns, Smart transitions and build-up logic. The app also generates the whole-beat cuts. Both demos interpolate between the app’s samples at ten-point Intensity intervals. Colours and lamp response times are illustrative. The application source is outside this repository.

Serve `docs` with `python3 -m http.server 49184 --bind 127.0.0.1 -d docs`. With Chrome installed, run `npm test` in another terminal. Tests check responsive layouts, accessibility, controls, reduced motion, embeds and fallbacks. They also render both social cards. Run `node check.cjs https://ethansk.github.io/lights-action/` for a read-only check of the deployed site.

[Website licence](LICENSE) · [Scope and exclusions](LICENSING.md). The app has separate terms. The developer is responsible for the app and support. Philips and Signify do not sponsor or endorse it.
