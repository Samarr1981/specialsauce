# SpecialSauce

A tool that turns a restaurant's overstocked inventory into weekly specials worth putting on the menu.

Live demo: https://specialsauce.vercel.app/

## Why this exists

Restaurants end up sitting on ingredients that aren't moving fast enough, and menu items that quietly underperform week to week. Usually a manager just eyeballs the walk-in and guesses at a special. This reads the actual menu, inventory, and sales data and works out what's piling up, then builds specials around it that a kitchen would actually want to cook.

## How it works

You upload three CSVs: current menu, inventory levels, and the past week's sales (or load the built-in sample data to try it without any files on hand). The app cross-references stock levels against sales velocity to find what's overstocked and underselling, then sends that to Claude, which drafts four specials designed around the ingredients that need to move.

## Tech stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Anthropic SDK, Claude Sonnet

## Scope

Built solo in a single evening at the 7shifts x Anthropic Build Night. It's intentionally in-memory, no auth, no database. Persistence wasn't part of the problem the demo needed to solve.

## Setup

```bash
git clone <repo-url>
cd specialsauce
pnpm install
echo "ANTHROPIC_API_KEY=your-key-here" > .env.local
pnpm dev
```

![screenshot](./screenshot.png)
