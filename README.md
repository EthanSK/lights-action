# Mic Light website

[Try Mic Light](https://ethansk.github.io/mic-light/). Meet your lights. Let the room match your mind’s theatre.

Watch a short conversation in a Three.js studio. The amber lamp follows the person wearing a headset. The blue lamp responds when Codex replies. Pause and drag the position slider to see either side, or try each voice and music separately. Jump to the build-up, change the tempo or compare Smart with the fixed patterns. The original loop starts silent. Sound is optional. [See the two bulbs above my desk](https://ethansk.github.io/ethan-setup/#hue).

This repository publishes the website only. The Mac app is a private build for Apple silicon, macOS 15 or later, Node.js 22 or later, a configured local Hue adapter and a Hue Bridge with compatible colour lamps. H Chat is optional. There is no public installer or app source here.

Serve `docs` over HTTP to preview the site. The captioned conversation is scripted and silent. Its text and lighting also work with the inline SVG if 3D is unavailable. Reduced motion starts the preview paused. The 3D scene remembers a render resolution on this device and adjusts it as performance changes. The preview never reads your microphone, music library or Hue Bridge. The setup site embeds the same page with `?embed=1`.

The checked-in performance (`docs/show.js`) comes from synthetic band levels and the Mac app’s own pattern catalogue, Smart decisions and build-up effects. The demo plays those light cues at the tempo you choose. It doesn’t analyse a visitor’s music. The dial and browser colours are illustrations.

Run `npm ci` and `npm run build` to bundle `studio.mjs` and `quality.mjs` with Three.js, update its licence and refresh asset fingerprints. `node render.mjs --check` verifies the generated files. When the private app is available alongside this website, `node render.mjs` also regenerates the cues and pattern descriptions, and the check verifies them against the engine. The public website runs with the supplied performance alone.

The original website is source-available under [Ethan Source-Available No-Sale Terms v1.1](LICENSE). See [scope and exclusions](LICENSING.md).

With Chrome installed, run `python3 -m http.server 49184 --bind 127.0.0.1 -d docs` and `npm test` from the repository root in separate terminals. The tests check the conversation, rendering, music patterns, keyboard controls, small screens, fallback and accessibility. They also regenerate the social card. Run `node check.cjs https://ethansk.github.io/mic-light/` to check the live page without generating anything.
