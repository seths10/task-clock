# Task Clock

[![CI](https://github.com/seths10/task-clock/actions/workflows/ci.yml/badge.svg)](https://github.com/seths10/task-clock/actions/workflows/ci.yml)

My spin on the usual to-do app: instead of a list, you track your day on a
24-hour clock. Each task is drawn as a coloured arc on the dial, so you can see
at a glance how your day is split up.

**Live demo:** [task-clocked.vercel.app](https://task-clocked.vercel.app)

<div align="center">
  <img src="./docs/screenshots/desktop-dark.png" alt="Task Clock showing tasks as coloured arcs on a 24-hour dial" width="800">
</div>

## What it does

- **Add a task on the clock.** Click the start time on the dial, then the end
  time, or drag from the start to the end. A dashed arc shows the slot as you
  go, snapped to 15 minutes. Escape or a click outside cancels.
- **Or use the + button.** The add-task panel has a name, start and end
  pickers that step by 1 hour and 15 minutes (buttons or arrow keys), and
  colour presets. It shows the duration, and "ends next day" for overnight
  tasks, as you change the times.
- **See it on the dial.** The clock runs from midnight at the top, clockwise
  through noon at the bottom. A teal hand shows the current time.
- **Tasks can cross midnight**, e.g. 22:00 to 01:00.
- **Hover a task** to see its start and end time.
- **Press and hold a task for 3 seconds** to delete it. Moving the pointer away
  cancels the delete.
- **Timeline** lists your tasks in start-time order (beside the clock on
  large screens, under it on phones).
- **Light and dark mode**, following your system setting by default.
- Tasks are saved in your browser's `localStorage`, so there's no account or
  backend.

## Screenshots

Adding a task by picking a slot on the clock:

<img src="./docs/screenshots/desktop-light-add-task.png" alt="The add-task panel open after picking 2 PM to 4:30 PM on the clock" width="800">

On a phone:

<p>
  <img src="./docs/screenshots/mobile-dark.png" alt="Task Clock on a phone with the timeline under the clock" width="260">
  <img src="./docs/screenshots/mobile-dark-add-task.png" alt="The add-task panel on a phone" width="260">
</p>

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
  an angle into x/y coordinates, drawing arcs that cross midnight, and the
  reverse: turning a clicked point back into a time, snapped to 15 minutes
- `lib/task-time.test.ts`: turning the panel's "HH:MM" times into local dates,
  overnight tasks, stepping and durations, and time formatting, checked in
  several time zones (the tests run in Asia/Kolkata, UTC+5:30, so code that
  used UTC by mistake fails)
- `lib/utils.test.ts`: the random colour generator
- `schema/schema.test.ts`: the Zod rules for the add-task panel

GitHub Actions runs lint, type-check, tests and build on every push to
`master` and on every pull request (see `.github/workflows/ci.yml`).

## Project structure

```
app/                    Next.js routes, layout and global styles
components/add-task     The add-task panel, time steppers and colour swatches
components/home-client  Page state: tasks, the panel and the timeline
components/model        The SVG clock (task arcs, long-press delete) and the
                        dashed preview of a slot being picked
components/navbar       Date, time and theme toggle
hooks/useSlotPicker.ts  Click or drag on the clock to pick a time slot
components/ui           shadcn/ui building blocks
lib/clock-math.ts       Pure angle and coordinate maths for the dial
lib/task-time.ts        Local-time parsing and formatting for task times
lib/utils.ts            Date-name and colour helpers
schema/schema.ts        Zod schema for the add-task panel
types/                  Shared TypeScript types
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) and the
[Code of Conduct](./CODE_OF_CONDUCT.md). Licensed under the [MIT License](./LICENSE).
