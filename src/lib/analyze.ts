import Anthropic from "@anthropic-ai/sdk";
import { readFile } from "fs/promises";
import type { ExtractedFrame } from "./frames";

const anthropic = new Anthropic();

export interface CoachingFeedback {
  overallScore: number;
  summary: string;
  stance: string;
  edgeControl: string;
  bodyMechanics: string;
  lineChoice: string;
  drills: string[];
  timestamps: { time: number; feedback: string }[];
  progressionTip: string;
}

const ANALYSIS_PROMPT = `You are an expert snowboard coach with 20+ years of experience coaching riders from beginners to pro-level. You're analyzing video frames from a snowboard session.

Analyze these frames carefully and provide coaching feedback. Consider:

1. **Stance & Balance** — Weight distribution, knee bend, ankle flex, core stability, upper body position
2. **Edge Control** — Edge initiation, pressure through the turn, transition smoothness, edge angle
3. **Body Mechanics** — Shoulder rotation, hip alignment, arm placement, head position, line of sight
4. **Line Choice** — Route through terrain, speed management, preparation for features

For each frame, note the timestamp and specific observations.

Provide your response as JSON with this exact structure:
{
  "overallScore": <number 1-10>,
  "summary": "<2-3 sentence overall assessment>",
  "stance": "<specific stance feedback>",
  "edgeControl": "<specific edge control feedback>",
  "bodyMechanics": "<body mechanics feedback>",
  "lineChoice": "<line choice feedback if visible>",
  "drills": ["<drill 1>", "<drill 2>", "<drill 3>", "<drill 4>"],
  "timestamps": [
    {"time": <seconds>, "feedback": "<what's happening and what to improve>"}
  ],
  "progressionTip": "<one specific next step for their progression>"
}

Be constructive, specific, and actionable. Reference what you see in the frames. If a frame is blurry or the rider isn't visible, note that rather than guessing.`;

export async function analyzeFrames(
  frames: ExtractedFrame[],
  skillLevel: string,
  focusArea: string
): Promise<CoachingFeedback> {
  // Build image content blocks
  const imageBlocks = await Promise.all(
    frames.map(async (frame) => {
      const buffer = await readFile(frame.path);
      const base64 = buffer.toString("base64");
      return {
        type: "image" as const,
        source: {
          type: "base64" as const,
          media_type: "image/jpeg" as const,
          data: base64,
        },
      };
    })
  );

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4000,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `${ANALYSIS_PROMPT}\n\nRider skill level: ${skillLevel}\nFocus area: ${focusArea}\n\nFrames extracted from video (timestamps in seconds from start):${frames.map((f) => `\n- Frame ${f.index + 1} at ${f.timestamp}s`).join("")}`,
          },
          ...imageBlocks,
        ],
      },
    ],
  });

  const textBlock = response.content.find((c) => c.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  // Extract JSON from response
  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in Claude response");
  }

  return JSON.parse(jsonMatch[0]) as CoachingFeedback;
}
