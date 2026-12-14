# Mic Light website

[Try the silent room demo](https://ethansk.github.io/mic-light/). Meet your lights. Let the room match your mind’s theatre. Adjust the level of a voice or a reply and the tempo of a song.

This repository publishes the website only. The Mac app is a private build for Apple silicon, macOS 15 or later, Node.js 22 or later, a configured local Hue adapter and a Hue Bridge with compatible colour lamps. H Chat is optional. There is no public installer or app source here.

Serve the docs directory over HTTP to preview it. The page uses plain HTML, CSS, JavaScript and inline SVG. Check all three sources, pause, keyboard controls and reduced motion. The preview never connects to your devices.

The original website is source-available under [Ethan Source-Available No-Sale Terms v1.1](LICENSE). See [scope and exclusions](LICENSING.md).

With Playwright, Chrome and axe-core available, serve docs on 127.0.0.1 port 49184 and run `node check.cjs` from the repository root to test the preview and regenerate the social card. Pass the published URL as the first argument to check the live page without generating anything.
