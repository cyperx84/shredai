// Frame extraction from uploaded video using ffmpeg
// Extracts key frames at intervals for AI vision analysis

import { execFile } from "child_process";
import { promisify } from "util";
import { mkdir, writeFile, rm, readdir } from "fs/promises";
import path from "path";

const execFileAsync = promisify(execFile);

const FRAMES_DIR = "/tmp/shredai-frames";
const MAX_FRAMES = 12; // Keep analysis cost reasonable
const FRAME_INTERVAL = 2; // seconds between frames

export interface ExtractedFrame {
  path: string;
  timestamp: number;
  index: number;
}

export async function extractFrames(videoPath: string): Promise<ExtractedFrame[]> {
  await mkdir(FRAMES_DIR, { recursive: true });

  // Get video duration
  const { stdout: durationRaw } = await execFileAsync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    videoPath,
  ]);
  const duration = parseFloat(durationRaw.trim());

  // Calculate interval to get ~MAX_FRAMES
  const interval = Math.max(FRAME_INTERVAL, Math.ceil(duration / MAX_FRAMES));

  // Extract frames
  const outputPath = path.join(FRAMES_DIR, "frame-%03d.jpg");
  await execFileAsync("ffmpeg", [
    "-i", videoPath,
    "-vf", `fps=1/${interval}`,
    "-q:v", "2", // high quality
    "-frames:v", String(MAX_FRAMES),
    outputPath,
  ]);

  // Read extracted frames
  const files = await readdir(FRAMES_DIR);
  const frames: ExtractedFrame[] = files
    .filter((f) => f.endsWith(".jpg"))
    .sort()
    .map((f, i) => ({
      path: path.join(FRAMES_DIR, f),
      timestamp: i * interval,
      index: i,
    }));

  return frames;
}

export async function cleanupFrames(): Promise<void> {
  await rm(FRAMES_DIR, { recursive: true, force: true });
}
