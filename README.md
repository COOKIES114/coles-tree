# Cole Simulator

**[Play in the browser](https://cookies114.github.io/coles-tree/)** · [Cole vs. endless Epsteins](https://cookies114.github.io/coles-tree/?endless=jeffrey-epstein)

Start with an empty clearing. Deploy up to eight invincible Coles and 96 opponents at once. Every Cole has blond curls, a brown sleeveless hoodie, jeans, socks, brown clogs and an open school Chromebook.

## Play

- Select **Cole** and click or drag on the blue half. Place **little birds**, **big birds** and **Goblins** on red. Drag a unit to move it. Right-click to erase, or choose the eraser on a touch screen.
- Open **Roster** and type a count for any opponent. Use **+** or **−** to adjust it, or hold Shift to change it by ten. **Add all 13** adds one of each named fighter. Press **Done** to apply the changes. Extra fighters enter as others fall.
- Tap **∞** beside any opponent for endless replacements. A new selection starts with 12 fighters. Change that number to adjust the crowd, then press **Done** and **Battle**. Choose **End run** for a breakdown of eliminations. Replay resets the totals.
- The named fighters have fictional abilities that can be combined. Five entries use costumed forest creatures and the diary keeper is a fictional girl. The portraits show the models used in the game.
- The shuffle button cycles through a line, columns, a wedge and scattered positions. Undo restores the last edit, including a cleared field.
- Use the settings sliders to activate an extra rule or turn on costumes for regular forest opponents.
- Press **Battle** to watch the simulation. Cole swings automatically at close range. Time a wide swing to hit more opponents. Every Cole is invincible. The results list shows who was eliminated and how many of each unit fell.
- Hold Shift and drag to orbit, or drag during an automated battle. Scroll or pinch to zoom. Press **P** to control the first Cole. Use WASD or tap a destination. Press **P** again to resume automatic combat.

| Key | Action |
| --- | --- |
| 1 / 2 / 3 / 4 | Select Cole, little bird, big bird or Goblin |
| X / Z | Select eraser or undo |
| Space | Start, pause, resume or replay |
| E | Wide Chromebook swing |
| P | Toggle direct control of Cole |
| T | Cycle through normal, quarter, half and double speed |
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

The simulation advances in fixed steps of 1/90 second. The test suite covers joints, costumes, invincibility, deployment limits, finite reserves, endless replacements, the combined roster, elimination reports and individual rules.

Built with Three.js and Manrope. Their licenses are embedded in the HTML.
