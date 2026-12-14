# Task Clock

[![CI](https://github.com/seths10/task-clock/actions/workflows/ci.yml/badge.svg)](https://github.com/seths10/task-clock/actions/workflows/ci.yml)

Track your day on a 24-hour clock. Each task is drawn as a coloured arc on the
dial, so you can see at a glance how your day is split up.

**Live demo:** [task-clocked.vercel.app](https://task-clocked.vercel.app)

<div align="center">
  <img src="./image.png" alt="Task Clock showing tasks as coloured arcs on a 24-hour dial" width="800">
</div>

## What it does

- **Add a task** with a name, a start time, an end time and an optional colour
  (a random colour is picked if you skip it).
- **See it on the dial.** The clock runs from midnight at the top, clockwise
  through noon at the bottom. A teal hand shows the current time.
- **Tasks can cross midnight**, e.g. 22:00 to 01:00.
- **Hover a task** to see its start and end time.
- **Press and hold a task for 3 seconds** to delete it. Moving the pointer away
  cancels the delete.
- **Timeline** on the left lists your tasks in start-time order.
- **Light and dark mode**, following your system setting by default.
- Tasks are saved in your browser's `localStorage`, so there's no account or
  backend.

## Tech stack

| Area       | Tools                                                    |
| ---------- | -------------------------------------------------------- |
| Framework  | [Next.js 14](https://nextjs.org) (App Router), React 18  |
| Language   | TypeScript                                               |
| Styling    | Tailwind CSS, [shadcn/ui](https://ui.shadcn.com) components |
| Animation  | framer-motion                                            |
| Forms      | react-hook-form with [Zod](https://zod.dev) validation   |
| Theming    | next-themes                                              |
| Testing    | [Vitest](https://vitest.dev)                             |
| CI / hosting | GitHub Actions, Vercel                                 |

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/seths10/task-clock.git
cd task-clock
npm install
npm run dev
```

Then open <http://localhost:3000>.

For a production build:

```bash
npm run build
npm start
```

## Test it

```bash
npm test            # run the unit tests once
npm run test:watch  # re-run tests as you edit
npm run lint        # ESLint (next/core-web-vitals)
npm run typecheck   # TypeScript, no output files
```

The tests cover the pure logic behind the app:

- `lib/clock-math.test.ts`: turning a time into an angle on the 24-hour dial,
  an angle into x/y coordinates, and drawing arcs that cross midnight
- `lib/task-time.test.ts`: turning the form's "HH:MM" times into local dates,
  overnight tasks and time formatting, checked in several time zones (the
  tests run in Asia/Kolkata, UTC+5:30, so code that used UTC by mistake fails)
- `lib/utils.test.ts`: the random colour generator
- `schema/schema.test.ts`: the Zod rules for the add-task form

GitHub Actions runs lint, type-check, tests and build on every push to
`master` and on every pull request (see `.github/workflows/ci.yml`).

## Project structure

```
app/                    Next.js routes, layout and global styles
components/home-client  Page state: tasks, the add-task form and the timeline
components/model/Clock  The SVG clock face, task arcs and long-press delete
components/navbar       Date, time and theme toggle
components/ui           shadcn/ui building blocks
lib/clock-math.ts       Pure angle and coordinate maths for the dial
lib/task-time.ts        Local-time parsing and formatting for task times
lib/utils.ts            Date-name and colour helpers
schema/schema.ts        Zod schema for the add-task form
types/                  Shared TypeScript types
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the
[Code of Conduct](./CODE_OF_CONDUCT.md). Licensed under the [MIT License](./LICENSE).
