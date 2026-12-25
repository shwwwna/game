# Four Fields

Eight calm learning games for ages 5 to 12, in one place. A child picks a game from a map of four fields, answers a short set of questions, plants something in a garden, and stops when the sun goes down.

Play it at https://game.bysnstudio.com

## The games

| Field | Game | Ages 5–6 | Ages 11–12 |
| --- | --- | --- | --- |
| Numbers | The Balance | Match a pile of pears | Find the weight of a mystery box |
| Numbers | Garden Beds | Make a bed for 6 carrots | Work out a bed from its area and fence |
| Words | Word Blocks | Spell a picture | Build a word from its parts |
| Words | Find the Sentence | Who was on the sock? | Which sentence is evidence? |
| Puzzles | Snail's Path | Plan a short path | Find a plan that works when repeated |
| Puzzles | What Comes Next? | Finish a row | Finish a square with two or three rules |
| Everyday | Market Stall | Pay ₱7 exactly | Pay after 25% off |
| Everyday | Clock Tower | Set 4 o'clock | When does the film end? |

Ages 7–8 and 9–10 sit between those two.

## Calm on purpose

Please keep these when changing anything:

- No coins, streaks, prizes by chance, countdowns, ads, sound effects or autoplay. Nothing is lost by stopping.
- After a wrong answer there is a short pause and a hint. After three, it can show how.
- A set is four or five questions. Then it suggests something to do away from the screen.
- Each child has a number of minutes a day: 15 for ages 5 and 6, and 20 for older children, until a grown-up changes it. The sun crosses the sky as they are used. A question is never cut off halfway.

## Levels

Age sets the first level. After two good sets in a row (at most one slip each), the child is asked if they want harder ones. After a very hard set the level drops by one. A grown-up can set the level of each game.

## What it keeps

Names, ages and progress stay in the browser on that device. Nothing is sent anywhere, and the page loads nothing from other sites. The grown-ups' code keeps children out of the settings, but it is not a strong lock: clearing the browser's data removes it, along with all progress.

The voice is the one built into the device. Where there is none, the speaker button is hidden.

## Run it on your computer

There is nothing to build. Serve the `public` folder and open the address it prints:

```
npx serve public
```

## Put changes live

Push to `main`. Cloudflare Workers Builds picks it up and deploys it with `wrangler.toml`.

## What is where

| Path | What it is |
| --- | --- |
| `public/content.js` | Pictures, reading passages, word lists, and the things to do away from the screen |
| `public/games.js` | The eight games |
| `public/app.js` | Pages, saving, the daily limit and the grown-ups' page |
| `public/style.css` | The look, light and dark |
| `art/share.js` | Draws the icons and the link preview |
| `test/` | Checks, most of which play the games in a real browser |

To add a reading passage, add it to `READ` in `public/content.js`: a title, four sentences, and two questions with the number of the sentence that answers each, counting from 0.

## Checks

```
node test/rules.js      makes 18,560 questions and solves every one
node test/play.js       plays all eight games at all four levels
node test/flow.js       hints, planting, the daily limit, the grown-ups' page
node test/layout.js     every page on five screen sizes, light and dark
```

They need Node and Playwright with Chromium (`npm install playwright && npx playwright install chromium`).

The font is Andika, made by SIL for people who are learning to read, under the SIL Open Font License (`public/andika-license.txt`).
