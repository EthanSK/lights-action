# Mic Light website

[Try Mic Light](https://ethansk.github.io/mic-light/). Meet your lights. Let the room match your mind’s theatre.

Switch between your voice, a Codex reply and music. Jump to the build-up, change the tempo or compare Smart with the fixed patterns. The original loop starts silent. Sound is optional. [See the two bulbs above my desk](https://ethansk.github.io/ethan-setup/#hue).

This repository publishes the website only. The Mac app is a private build for Apple silicon, macOS 15 or later, Node.js 22 or later, a configured local Hue adapter and a Hue Bridge with compatible colour lamps. H Chat is optional. There is no public installer or app source here.

Serve the docs directory over HTTP to preview it. The page uses plain HTML, CSS, JavaScript and inline SVG. Check all three sources, pause, keyboard controls and reduced motion. The preview never reads your microphone, music library or Hue Bridge. The setup site embeds the same page with `?embed=1`.

The checked-in performance (`docs/show.js`) comes from synthetic band levels and the Mac app’s own pattern catalogue, Smart decisions and build-up effects. The demo plays those light cues at the tempo you choose. It doesn’t analyse a visitor’s music. The dial and browser colours are illustrations.

Run `node render.mjs --check` to check asset fingerprints. When the private app is available alongside this website, `node render.mjs` also regenerates the cues and pattern descriptions, and the check verifies them against the engine. The public website runs with the supplied performance alone.

The original website is source-available under [Ethan Source-Available No-Sale Terms v1.1](LICENSE). See [scope and exclusions](LICENSING.md).

With Playwright, Chrome and axe-core available, serve docs on 127.0.0.1 port 49184 and run `node check.cjs` from the repository root to test the preview and regenerate the social card. Pass the published URL as the first argument to check the live page without generating anything.
