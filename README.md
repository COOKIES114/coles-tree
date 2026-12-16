# Cole's Tree

**[Play in the browser](https://cookies114.github.io/coles-tree/)**

Cole has a brown hoodie, jeans, socks, brown clogs and infinite health. Set him loose in a forest clearing and see how quickly he can clear a crowd of angry Trees and Goblins.

## Play

- Use the counters to set up 1–16 opponents. Drag the fighters around or roll the die to rearrange them.
- Choose **Presets** for 13 optional battle rules. Hover over an option to read its effect. The names are menu labels for fictional challenges. Only Cole, Trees and Goblins appear on the battlefield.
- Toggle **Costumes** in that menu to dress up the forest team independently of the selected rule.
- Hit **Battle** and Cole handles the fighting. Time **Slam** to launch nearby enemies into the air. Characters can knock each other over as they fly.
- Drag the ground to orbit and use the scroll wheel to zoom. The **?** button opens the guide.

| Key | Action |
| --- | --- |
| Space | Start, pause, resume or replay |
| E | Super slam |
| S | Cycle through normal, quarter, half and double speed |
| R | Return to setup |
| C | Center the camera |
| M | Toggle audio |
| F | Toggle fullscreen |

## Run offline

Use **Code → Download ZIP**, extract it and open the HTML file in a browser with WebGL 2. All models and sounds are generated locally. No account, CDN or server is needed.

## Development

Use Node.js 20 or later. Run `npm ci`, then `npm test` and `npm run build`. The source lives in `src/`. The build script bundles the game and fonts into the single `index.html` published from the root of `main`. Commit the regenerated file alongside source edits.

The simulation advances in fixed steps of 1/90 second. The test suite covers the rig joints, costumes, invincibility, character limit, knockouts and all preset rules.

Built with Three.js, Lilita One and Nunito. Their licenses are embedded in the HTML.
