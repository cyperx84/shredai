import { NextRequest, NextResponse } from "next/server";
import { writeFile, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { extractFrames, cleanupFrames } from "@/lib/frames";
import { analyzeFrames } from "@/lib/analyze";
import { supabase } from "@/lib/supabase";

const UPLOAD_DIR = "/tmp/shredai-uploads";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const video = formData.get("video") as File;
    const skillLevel = (formData.get("skillLevel") as string) || "intermediate";
    const focus = (formData.get("focus") as string) || "general";

    if (!video) {
      return NextResponse.json({ error: "No video uploaded" }, { status: 400 });
    }

    if (video.size > 500 * 1024 * 1024) {
      return NextResponse.json({ error: "Video too large (max 500MB)" }, { status: 400 });
    }

    // Save video to temp dir
    const buffer = Buffer.from(await video.arrayBuffer());
    const videoId = crypto.randomUUID();
    const videoPath = path.join(UPLOAD_DIR, `${videoId}.mp4`);

    await writeFile(videoPath, buffer);

    try {
      // Extract key frames
      const frames = await extractFrames(videoPath);

      if (frames.length === 0) {
        return NextResponse.json({ error: "Could not extract frames from video" }, { status: 400 });
      }

      // Analyze with Claude Vision
      const feedback = await analyzeFrames(frames, skillLevel, focus);

      // Store results
      const analysisId = crypto.randomUUID();
      const { error: dbError } = await supabase.from("analyses").insert({
        id: analysisId,
        video_id: videoId,
        skill_level: skillLevel,
        focus_area: focus,
        feedback,
        frame_count: frames.length,
      });

      if (dbError) {
        console.error("DB error:", dbError);
        // Still return results even if DB fails
      }

      return NextResponse.json({
        analysisId,
        feedback,
        frameCount: frames.length,
      });
    } finally {
      // Cleanup
      await cleanupFrames();
      await unlink(videoPath).catch(() => {});
    }
  } catch (err) {
    console.error("Analysis error:", err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}
