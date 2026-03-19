# ShredAI 🏂🧠

Upload snowboard footage. Get instant AI coaching on technique, form, and progression.

## How It Works

1. **Upload** your snowboard clip (any angle, any terrain)
2. **Extract** key frames using ffmpeg
3. **Analyze** with Claude Vision — stance, edge control, body mechanics, line choice
4. **Get feedback** — timestamped observations, drills, progression tips

## Tech Stack

- Next.js 15 + TypeScript + Tailwind
- Claude Vision (Anthropic) for frame analysis
- ffmpeg for frame extraction
- Supabase for persistence

## Setup

```bash
cp .env.example .env.local
# Fill in Supabase + Anthropic keys

npm install
npm run dev
```

## Architecture

```
Upload → ffmpeg (frame extraction) → Claude Vision (analysis) → Results page
                                    → Supabase (persist)
```

- `/api/analyze` — POST video, returns analysis ID + feedback
- `/upload` — drag-and-drop video upload with skill level + focus selection
- `/results?id=` — full coaching breakdown with timeline, drills, progression

## Cost Per Analysis

- ~12 frames extracted from video
- Claude Sonnet Vision call: ~$0.05-0.15 per analysis depending on frame count
