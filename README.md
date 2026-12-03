# Cric Four 🏏

**Connect 4 meets cricket trivia!**

Drop your disc into a column by correctly answering a cricket question first. Wrong answer or timeout? The turn passes to your opponent. First to get **4 in a row** (horizontal, vertical, or diagonal) wins. If the board fills up with no winner, a **Super Over** tiebreaker guarantees a result!

---

## How to Run

No build step needed.

1. Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari 16+).
2. Everything runs locally — no server, no install.

---

## File Structure

```
cric-four/
├── index.html      — Game markup, 4 screens + modals
├── styles.css      — All styling: Connect-4 board, disc animations, stadium theme
├── script.js       — Game logic, AI, power-ups, Super Over, sounds, localStorage
├── questions.js    — 82 cricket questions + helper utilities
└── README.md       — This file
```

---

## Game Rules

| Step | What happens |
|------|-------------|
| **Select column** | Tap a column header arrow (or use ← → arrow keys and Enter). |
| **Answer question** | A cricket trivia question appears. You have **15 seconds**. |
| **Correct ✅** | Your disc drops into the column with a gravity animation. |
| **Wrong / timeout ❌** | No disc placed. Turn passes. The correct answer is shown. |
| **Win** | First player to have **4 discs in a row** (any direction) wins. |
| **Full board** | Triggers a **Super Over** — no draws! |

---

## Super Over Tiebreaker

When the board is completely full with no 4-in-a-row:

1. Player X (🔴) is asked a question.
2. Player O (⚪) is asked a question.
3. If only one player answered correctly → that player wins.
4. If both answered correctly, or both missed → repeat until someone has the advantage.

---

## Power-Ups (optional — toggle on the Home screen)

| Power-up | How to earn it | What it does |
|----------|---------------|-------------|
| **🔥 Six!** | Answer **2 questions correctly in a row** | Click the badge to remove one of your opponent's discs from the **bottom** of any column you choose. Discs above it slide down. One use per game per player. |
| **📺 DRS Review** | Available from the start | After getting an answer wrong, click the DRS badge **before** clicking Continue to retry the same question. **1 review per player per game.** |

---

## Game Modes

| Mode | Description |
|------|-------------|
| **Two Players** | Both players on the same device, taking turns. |
| **Vs Computer** | Human plays 🔴, the AI plays ⚪. AI uses win → block → center column strategy. AI answer accuracy scales with difficulty. |

---

## Difficulty

| Setting | AI accuracy | Question pool |
|---------|-------------|---------------|
| Easy    | 50 %        | Easy questions only |
| Medium  | 65 %        | Medium questions only |
| Hard    | 80 %        | Hard questions only |
| All     | 60 %        | All questions |

---

## Quiz Match Rules

1. **Match Length & Wickets:** 2 overs (default) or 5 overs, 6 balls per over, 3 wickets per side.
2. **Coin Toss:** Winner chooses to bat or bowl first.
3. **Every Ball:**
   - **Bowler** picks a question category (plus optional 1-per-innings **Googly**).
   - **Batter** picks a shot:
     - **Defend:** Easy question → +1 run (safe dot ball on miss).
     - **Drive:** Medium question → +4 runs (OUT on miss).
     - **Slog:** Hard question → +6 runs (OUT on miss).
   - **Powerplay (1/innings, batter's call at start of an over):** Doubles runs (`2 / 8 / 12`) and doubles wicket cost (`2` wickets, capped at remaining wickets).
   - **Momentum Free Hit:** 3 consecutive correct answers earn a **Free Hit** on the next ball (cannot be out; miss = dot ball; streak resets).
   - **DRS Review (1/innings):** Retry a fresh question after an out decision (not available on Free Hit).
4. **Super Over:** Tied matches go to a 1-over, 1-wicket Super Over, followed by sudden-death trivia if still tied.
5. **Tuning (`MATCH_CONFIG` in `match.js`):** All overs, wickets, shot runs, Powerplay multiplier/cost, Free Hit streak length, and AI probabilities live in `MATCH_CONFIG` and can be toggled on/off cleanly.
6. **Question Validation:** Run `node tools/validate-questions.js` to validate format, duplicates, banned words, and category/difficulty counts.

---

## Challenge Types & Tiers

When **Challenges: Mixed** is selected (default), each turn picks a weighted random challenge (never repeating the same type more than twice in a row):

| Challenge Type | Time | Goal | Tier Reward |
|----------------|------|------|-------------|
| **Classic** | 15s | 4-option multiple choice | Single (+1 streak) |
| **Googly (Who Am I?)** | 20s | 5 clues revealed every 4s; 1 guess from 4 names | Clue 1–2: **SIX!** (+3), Clue 3: **FOUR!** (+2), Clue 4–5: **Single** (+1) |
| **Head to Head** | 8s | Pick the higher value (A or B); 3-chain on Hard | Single (+1) / **FOUR!** (+2) on Hard 3-chain |
| **Rapid Over** | 6s × 3 | 3 True/False statements; need 2/3 | 2/3: **Single** (+1), 3/3: **FOUR!** (+2) |
| **Batting Order** | 20s | Tap 4 items in exact order (Medium/Hard) | **FOUR!** (+2) |

### Difficulty Weights
- **Easy**: Classic 45%, Rapid Over 25%, Head to Head 20%, Googly 10%, Batting Order 0%
- **Medium / All**: Classic 30%, Rapid Over 15%, Head to Head 20%, Googly 20%, Batting Order 15%
- **Hard**: Classic 20%, Rapid Over 10%, Head to Head 20%, Googly 25%, Batting Order 25%

---

## How to Add New Questions

Open `questions.js` and push a new object anywhere inside the `QUESTION_BANK` array:

```js
{
  question:    "In what year did the first day-night Test match take place?",
  options:     ["2013", "2015", "2017", "2019"],
  answerIndex: 1,         // 0-based index of the CORRECT option
  difficulty:  "medium",  // "easy" | "medium" | "hard"
  category:    "Test records"
              // "IPL" | "World Cups" | "Test records" |
              // "Rules and terminology" | "Legendary players" | "Stadiums and trivia"
}
```

> **Tips**
> - `answerIndex` must match the **original** `options` array — the game shuffles the display order automatically.
> - Only include well-established facts that won't go stale (avoid "current champion" or "reigning record holder" phrasings).
> - The no-repeat-within-a-game rule is enforced automatically; when the pool runs out it reshuffles.

---

## Keyboard Controls

| Key | Action |
|-----|--------|
| `←` / `→` | Move between column buttons |
| `Enter` / `Space` | Select the focused column |
| `Tab` | Move between UI controls |

---

## Browser Compatibility

Chrome 110+, Firefox 110+, Edge 110+, Safari 16+.  
Requires ES2020+ — all modern browsers qualify.

---

## License

MIT — do whatever you like with it!
