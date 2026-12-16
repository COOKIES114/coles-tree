# Cole Simulator

**[Play in the browser](https://cookies114.github.io/coles-tree/)**

Cole has a sleeveless brown hoodie, jeans, socks, brown clogs, an open school Chromebook and infinite health. Set him loose in a forest clearing and see how quickly he can clear a crowd of angry Trees and Goblins.

## Play

- Use the counters to set up 1–48 opponents. Drag the fighters around or roll the die to rearrange them.
- Choose the **settings sliders** for 13 optional battle rules. Hover over an option to read its effect. Open **Roster** to add individual fighters or a full lineup. Each entry activates its battle rule. Some are special Tree and Goblin variants.
- Toggle **Costumes** in that menu to dress up the regular forest units independently of the selected rule.
- Hit **Battle** and Cole handles the fighting. Time **Swing** to hit nearby enemies with the open Chromebook. Characters can knock each other over as they fly.
- Drag the ground to orbit and use the scroll wheel or pinch to zoom. The **?** button opens the guide.

| Key | Action |
| --- | --- |
| Space | Start, pause, resume or replay |
| E | Wide Chromebook swing |
| S | Cycle through normal, quarter, half and double speed |
| R | Return to setup |
| V | View the entire clearing |
| C | Center the camera |
| M | Toggle audio |
| F | Toggle fullscreen |

## Battle presets

All modifiers are optional. **Classic** starts without a modifier. Cole is always invincible.

| Preset | Effect |
| --- | --- |
| Gravity Well | Pulls everyone toward the center. |
| Bad Orders | Sends the forest team into a tight formation. |
| Vanishing Act | Swaps enemies in a cloud of dust. |
| Dear Diary | Rewinds Cole to his starting position once. |
| Private Island | Pushes opponents away from Cole for a moment. |
| Bass Drop | Makes everyone bounce in rhythm. |
| Coalition | Links opponents until they block their first hit. |
| Steppe Rush | Doubles enemy speed and puts goblins on wooden horses. |
| Change My Mind | A table distracts Cole as opponents flank him. |
| Silver Mode | Reflects knockback and lets fallen enemies rebound. |
| Palette Swap | Three colored decoys divert the first rush. |
| Route Runner | Gives each opponent a sidestep. |
| Cupcake Bait | The final opponent grows and charges. |

## Run offline

Use **Code → Download ZIP**, extract it and open the HTML file in a browser with WebGL 2. All models and sounds are generated locally. No account, CDN or server is needed.

## Development

Use Node.js 20 or later. Run `npm ci`, then `npm test` and `npm run build`. The source lives in `src/`. The build script bundles the game and fonts into the single `index.html` published from the root of `main`. Commit the regenerated file alongside source edits.

The simulation advances in fixed steps of 1/90 second. The test suite covers the rig joints, costumes, invincibility, character limit, knockouts and all preset rules.

Built with Three.js and Manrope. Their licenses are embedded in the HTML.
