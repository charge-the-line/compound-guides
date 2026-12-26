# Compound lift guides

A web preview of the 3D form guides in the Compound workout app: eleven
lifts you can turn, with the working muscles lit up and the common mistakes
shown next to good form.

The movements are computer-made illustrations, not recordings of a person,
and are not coaching or medical advice.

## How it is put together

- `src/` and `index.html`: the page.
- `public/data/`: the exercise data for the eleven lifts.
- `docs/`: the built site that GitHub Pages serves. Rebuild it with
  `npm install` and `npm run build`.

## Credits

- 3D player (`src/player/`) and exercise data from
  [talktofit-3d-exercises](https://github.com/cihataykas/talktofit-3d-exercises),
  MIT License, commit `f28f0b3bc43bdb826dd366a48aceba1b00261d20`. License text:
  `public/data/LICENSE-talktofit-3d-exercises.txt`. The TalktoFit name and
  logo are not covered by that license and are not used.
- Bench models from [gym3d](https://github.com/devteamdrew/gym3d), MIT
  License. License text: `public/data/equipment/gym3d-LICENSE.txt`.
