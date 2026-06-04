# Neenv — Self-Driving Loan Onboarding Agent

A working prototype built for the Neenv tech assignment. The idea is simple: instead of a dealer sitting and filling a loan form field by field, a chat agent does the heavy lifting — it fetches what it can, fills the form in real time, and flags anything that doesn't add up. A human then reviews the pre-filled application rather than keying in data from scratch.

Two rules guided every decision while building this:

- **The agent always leads.*** It tells you what it needs next. You never have to guess the next step.
- **The agent never guesses.** If a field's data isn't available, it says so and writes "Not available". A blank field is honest. A made-up number in a loan application is a liability.

**Live demo:** https://zingy-naiad-1c2648.netlify.app

---

## Tech stack

| Tool | Version | Why |
|---|---|---|
| React | 18.3.1 | Chat panel and live form — both update in real time as the agent works |
| Vite | 5.4.6 | Fast dev server and clean production builds with minimal config |
| Plain CSS | — | Styling with no extra dependencies or build steps |
| Node.js | 18+ | Required to run Vite and the dev toolchain |

No UI libraries, no state management libraries, no router. Just React, Vite, and CSS — kept deliberately small so the logic stays readable.

---

## How to run locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. To build for production:

```bash
npm run build
npm run preview
```

---

## Try these sample IDs

| ID | What happens |
|---|---|
| `ABCDE1234F` | Happy path — all fields fill cleanly, no flags at the end |
| `PQRST5678K` | Mismatch demo — ITR and GST turnover differ by ₹45L; bank account is in a personal name not the business name; both get flagged |
| `ZZZZZ0000Z` | No-data demo — agent can't find anything, marks every field "Not available", asks for the business name by hand |

Mock OTP (same for all): `123456`

---

## How the agent works

The agent is a plain state machine in `src/agent/agentEngine.js`. No LLM, no AI API calls. It's a pure function that takes the current step plus whatever the user typed, and returns the next messages, the form field updates, and the next step to move to.

I chose a rule-based approach because it's the only way to guarantee the "no hallucination" requirement. A generative model could invent a plausible-looking turnover figure — a state machine cannot, because every output is explicitly written in code. In lending, that distinction matters.

All mock data lives in `src/data/mockData.js`. There are no real API calls. Every simulated "fetch" is a setTimeout of around 700–900ms so the typing indicator and form fill animations feel like real network activity.

---

## Project structure

src/
agent/
agentEngine.js     — the state machine (pure function, no side effects)
data/
mockData.js        — all fake customer data hardcoded here
components/
ChatPanel.jsx      — left side: message list + input
MessageList.jsx    — renders agent and user bubbles
ChatInput.jsx      — text input or action buttons depending on step
FormPanel.jsx      — right side: the live application form
FormField.jsx      — individual field with status (filled/flagged/not-available)
App.jsx              — owns state via useReducer, wires both panels
styles.css           — all styling, plain CSS

---

## What's mocked vs what would be hard to build for real

Everything is mocked — GST registry lookups, ITR fetches, OTP delivery, bank statement parsing. In a real system each of those is a separate integration with its own auth, rate limits, error handling, and compliance requirements. The cross-checks (ITR vs GST turnover, account holder name vs business name) are hardcoded here but in production would run against live fetched data with far more edge cases to handle.