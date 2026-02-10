import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { synthesizeSpeech, getVoiceOptions, VoiceOption } from "./tts";
import { generateYouTubeContent } from "./youtube";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // TTS Router - Text to Speech with SRT generation
  tts: router({
    // Get available voice options
    voices: publicProcedure.query(() => {
      return getVoiceOptions();
    }),

    // Synthesize speech from text
    synthesize: publicProcedure
      .input(
        z.object({
          text: z.string().min(1).max(10000),
          voice: z.enum(["ava", "sonia", "jenny"]).default("ava"),
        })
      )
      .mutation(async ({ input }) => {
        const { text, voice } = input;

        // Generate audio and SRT
        const result = await synthesizeSpeech(text, voice as VoiceOption);

        // Generate unique file names
        const fileId = nanoid(10);
        const audioKey = `tts/${fileId}.mp3`;
        const srtKey = `tts/${fileId}.srt`;

        // Upload audio to S3
        const audioUpload = await storagePut(
          audioKey,
          result.audioBuffer,
          "audio/mpeg"
        );

        // Upload SRT to S3
        const srtUpload = await storagePut(
          srtKey,
          result.srtContent,
          "text/plain; charset=utf-8"
        );

        return {
          audioUrl: audioUpload.url,
          srtUrl: srtUpload.url,
          srtContent: result.srtContent,
        };
      }),
  }),

  // YouTube Content Generator
  youtube: router({
    // Generate YouTube titles and description
    generate: publicProcedure
      .input(
        z.object({
          scriptText: z.string().min(100).max(10000),
        })
      )
      .mutation(async ({ input }) => {
        const content = await generateYouTubeContent(input.scriptText);
        return content;
      }),
  }),
});

export type AppRouter = typeof appRouter;
