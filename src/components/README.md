## Components architecture and logic

This app is a single-route quiz built with React, React Router, Context API, and a countdown timer. Below is a detailed walkthrough of how each piece works, the state machines involved, and how components interact so new contributors can modify behavior confidently.

### Runtime flow overview
- `src/index.js` boots the app, wrapping `App` with `BrowserRouter` and `ContextProvider`.
- `src/App.js` defines routes and renders `Quiz` for `/` and fallback `*`.
- `src/context/Context.jsx` provides `{ state, dispatch }` via `GlobalContext`.
- `src/context/Reducer.jsx` handles a single action `timeOut` to flag time expiration.
- `src/core.js` exports `quizArray` (20 items), the canonical question source used by `Quiz`.
- `src/components/quiz/Quiz.jsx` implements the quiz UI/state machine.
- `src/components/Timer/Timer.jsx` renders the 5-minute countdown and dispatches `timeOut` when elapsed.

### Global state: `Context` and `Reducer`
- `GlobalContext` holds `state = { user: false }` initially.
- `dispatch({ type: 'timeOut', payload: { timeOut: true } })` mutates state to `{ user: { timeOut: true } }`.
- `Quiz` reads `state.user`. Any truthy value indicates the quiz has timed out and flips the UI into the timeout screen with a restart button.

### `Timer` component logic (`src/components/Timer/Timer.jsx`)
- Uses `react-countdown-circle-timer` to render two synchronized rings: minutes and seconds.
- Constants:
  - `minuteSeconds = 60`
  - `hourSeconds = 300` → total duration is 5 minutes (300s).
- Startup timing:
  - `stratTime = Date.now() / 1000` and `endTime = stratTime + 300`.
  - `remainingTime = endTime - stratTime` is used to seed both timers via `initialRemainingTime` so they start at 5:00.
- Display helpers:
  - `getTimeMinutes(time) = ((time % hourSeconds) / minuteSeconds) | 0`
  - `getTimeSeconds(time) = (minuteSeconds - time) | 0`
  - Renders minutes from `hourSeconds - elapsedTime` and seconds from `elapsedTime`.
- Completion behavior:
  - Minutes ring `onComplete` returns an array where the first element controls repeat.
  - If less than a minute remains (`remainingTime - totalElapsedTime <= minuteSeconds`), the ring does not repeat and dispatches `timeOut` to context.
  - Seconds ring keeps repeating while `remainingTime - totalElapsedTime > 0`.
- Visual:
  - Both rings use color `#2ecc71` and very small `size`/`strokeWidth` (both set to 1), presented side-by-side with a literal `:` between them.

Customization tips:
- Change total duration by editing `hourSeconds` (and ensure UI copies remain consistent).
- Update ring colors via the `colors` prop.
- Adjust visual size via `timerProps.size` and `strokeWidth`.

### `Quiz` component logic (`src/components/quiz/Quiz.jsx`)

State fields:
- `startQuiz` (boolean): gates the initial “Start” screen versus question UI.
- `currentQuestion` (number): index into `quizArray` (0..19).
- `informAnwser` (string | undefined): set to `"correct"` or `"wrong"` after a selection to inform the user and enable navigation.
- `loadProgress` (number): drives the top loading bar and a thin custom progress strip; increments by 5 per question.
- `options` (array|string): shuffled answer choices for the current question; defaults to `""` until computed.
- `rating` (0..3): Material UI star rating mapped from question `difficulty`.
- `result` (boolean): controls end-of-quiz UI; toggled to `false` on the last question to show results/try again.
- `disableOption` (boolean): disables the options after an answer is chosen.
- `scoreBar` ({ danger, orange, yellow }): cumulative percentages for the multi-segment score progress bar.
- `answer` ({ correct, wrong }): running counts of answers.
- `buttonRef` (ref array): keeps DOM refs for option buttons to reset classes when advancing.
- `state` from context: when `state.user` is truthy (timeout), the quiz shows the timeout screen.

Derived values and effects:
- `useEffect([currentQuestion])`:
  - Scrolls to top.
  - If `currentQuestion < 20`, computes and sets `options` as a shuffled array of `correct_answer + incorrect_answers` using `handleOptions`.
  - Sets `rating` based on `difficulty`: easy → 1, medium → 2, hard → 3, else 0.

Handlers and pure helpers:
- `handleOptions(optionArray)`: returns a shuffled copy using `Array.sort(() => Math.random() - 0.5)`.
- `checkAnswer(event)`:
  - If `currentQuestion === 19` (last question), flips `result` from `true` to `false` so the end controls appear.
  - Compares `event.target.innerText` to the current question `correct_answer`.
    - Correct path:
      - Increment `answer.correct` by 1.
      - Update `scoreBar.orange` via `orangeBar()` and `scoreBar.yellow` via `yellowBar()`.
      - Set `informAnwser = 'correct'`.
      - Add CSS class `correct` to the clicked button.
      - Disable all options; mark the correct option with `correct` and remove `quiz__hover` from others.
    - Wrong path:
      - Increment `answer.wrong` by 1.
      - Update `scoreBar.danger` via `dangerBar()` and `scoreBar.yellow` via `yellowBar()`.
      - Set `informAnwser = 'wrong'`.
      - Add CSS class `wrong` to the clicked button; also mark the correct option with `correct` and remove `quiz__hover` from others.
      - Disable all options.
- `handleNewQuestion()`:
  - Scroll to top.
  - Reset all option button classes back to `"quiz__hover"` via `buttonRef`.
  - Increment `currentQuestion`.
  - Clear `informAnwser`.
  - Increase `loadProgress` by 5.
  - Re-enable options (`disableOption = false`).
- Score percentages:
  - `orangeBar()` → `((answer.correct + 1) / quizArray.length) * 100` used right after a correct click; the `+1` anticipates the just-recorded correct answer.
  - `dangerBar()` → `((answer.wrong + 1) / quizArray.length) * 100` used right after a wrong click.
  - `yellowBar()` → `((currentQuestion + 1) / quizArray.length) * 100 - orange - danger` represents the remaining portion for answered-but-unscored progress.

Rendered UI states:
- Timeout screen (when `state.user` truthy): shows "Sorry Time Out" with a `Start Again` button that `window.location.reload()` to reset everything.
- Pre-start screen (`!startQuiz`): shows a "Start" CTA to set `startQuiz = true`.
- In-quiz screen:
  - Top loading bar (`react-top-loading-bar`) and a thin inline progress strip using `loadProgress`.
  - Question header with category, question number, and the `Timer`.
  - Difficulty stars (`@mui/material/Rating`) with `max={3}` using `rating` from difficulty mapping.
  - Question text and four option buttons:
    - While `options` is empty, shows a `CircularProgress`.
    - Each option is a `<button class="quiz__hover" disabled={disableOption} onClick={checkAnswer} ref={buttonRef[i]}>`.
  - Feedback and navigation:
    - When `informAnwser` is set, shows `Correct!` or `Wrong!` using the class name for styling.
    - If not last question and after answering, shows `Next Question`.
    - On last question, shows `Try Again` (reload) and a button to scroll down to results.
  - Score bar (4 stacked segments inside Bootstrap progress):
    - Orange = correct%, Danger (peach) = wrong%, Yellow = answered remainder%, Green = leftover to 100% so the bar always fills.
    - Also shows current score `%` based on questions attempted and max possible score `%` across all questions.

Data source: `quizArray` (`src/core.js`)
- `quizArray` is a 20-question array. Each item has `{ category, type, difficulty, question, correct_answer, incorrect_answers }`.
- `Quiz` always reads from `quizArray[currentQuestion]` and uses `quizArray.length` for percentages and bounds.
- Note: `src/questions.json` exists but is not referenced by the app. The quiz currently uses `src/core.js` exclusively.

Edge cases and caveats
- Answer matching uses `event.target.innerText` string equality against `correct_answer`. If markup or additional text is added to buttons, matching may break. Keep option button content to bare text.
- Encoded/special characters in questions/answers must match between options and `correct_answer` after rendering; if you change rendering to include HTML entities or decode/encode, re-verify matching.
- The score bar calculations assume a fixed total of `quizArray.length`. If you change the number of questions, all percentages adapt automatically, but visual increments (like `loadProgress += 5`) may no longer reflect the exact fraction per question.
- `window.location.reload()` is used to reset state on retry/start-again; this is simple but reloads the entire app. Consider a soft reset by resetting local/ctx state if needed.

How to extend
- Change timer duration: edit `hourSeconds` in `Timer.jsx`.
- Add question sources or load dynamically: update `core.js` to fetch or merge arrays; ensure `Quiz` handles loading states.
- Change difficulty-to-stars mapping: edit the `useEffect` mapping in `Quiz.jsx`.
- Improve answer matching: store an ID on options instead of comparing button text.
- Persist progress across reloads: lift `answer`, `currentQuestion`, and `scoreBar` to context or localStorage.
- Replace hard reloads with soft state resets for better UX.

File map
- `src/components/quiz/Quiz.jsx`: quiz state machine, options shuffling, scoring, progress visuals.
- `src/components/Timer/Timer.jsx`: dual-ring countdown, emits `timeOut` to context.
- `src/context/Context.jsx`: provides `{ state, dispatch }` globally.
- `src/context/Reducer.jsx`: handles `timeOut` action.
- `src/core.js`: exports `quizArray` used by `Quiz`.
- `src/App.js`: routes to `Quiz`.
- `src/index.js`: app bootstrap with router and context.


