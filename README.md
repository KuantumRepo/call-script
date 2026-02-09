# Cold Call Prompter

A fast, distraction-free web app for cold-calling agents with personalized scripts, timezone-aware variables, and integrated note-taking.

## Features

- **📝 Script Templates** - 5 built-in templates (Intro, Time Aware, Decision Maker, Follow-up, Referral)
- **🌍 Timezone-Aware Variables** - Auto-compute `{{greeting}}`, `{{current_time}}`, `{{current_date}}` based on customer's timezone
- **🔄 Dynamic Form Fields** - Fields auto-generated from template placeholders
- **📖 Teleprompter Mode** - Large, centered text optimized for reading
- **📓 Collapsible Notes Panel** - Toggle with button or press **N**
- **⏱️ Call Timer** - Track call duration with start/pause/reset
- **💾 Local Storage** - All data saved in browser, no server required
- **📤 Export Notes** - Download as TXT or CSV

## Quick Start

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Open http://localhost:3000
```

## How to Use

1. **Choose a template** or write your own script with `{{placeholders}}`
2. **Fill in lead details** - Form fields are auto-generated from your script
3. **Select customer's timezone** - Time variables will auto-adjust
4. **Click "Start Call"** - Enter immersive teleprompter mode
5. **Take notes** - Auto-saved to browser, export anytime

## System Variables

These are auto-computed based on the customer's timezone:

| Variable | Example Output |
|----------|----------------|
| `{{greeting}}` | "Good morning" / "Good afternoon" / "Good evening" |
| `{{current_time}}` | "2:30 PM" |
| `{{current_date}}` | "Saturday, February 8, 2026" |
| `{{current_day}}` | "Saturday" |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **N** | Toggle notes panel |

## Tech Stack

- **Next.js 15** - React framework
- **Tailwind CSS v4** - Styling
- **lucide-react** - Icons
- **react-textarea-autosize** - Auto-resizing textareas

## Privacy

All data is stored locally in your browser's localStorage. **No data is sent to any server.**

## License

MIT
