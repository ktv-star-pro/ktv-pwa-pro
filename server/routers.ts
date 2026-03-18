import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  songs: router({
    list: publicProcedure.query(() => db.getAllSongs()),
    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(({ input }) => db.searchSongs(input.query)),
    byLanguage: publicProcedure
      .input(z.object({ language: z.string() }))
      .query(({ input }) => db.getSongsByLanguage(input.language)),
    byGenre: publicProcedure
      .input(z.object({ genre: z.string() }))
      .query(({ input }) => db.getSongsByGenre(input.genre)),
    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getSongById(input.id)),
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        artist: z.string().min(1),
        youtubeId: z.string().min(1),
        language: z.enum(["Myanmar", "English", "Thai", "Chinese", "Korean"]),
        genre: z.enum(["Pop", "Rock", "Ballad", "R&B", "Hip-Hop", "Jazz", "Classical"]),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return db.createSong(input);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        artist: z.string().optional(),
        youtubeId: z.string().optional(),
        language: z.enum(["Myanmar", "English", "Thai", "Chinese", "Korean"]).optional(),
        genre: z.enum(["Pop", "Rock", "Ballad", "R&B", "Hip-Hop", "Jazz", "Classical"]).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        const { id, ...data } = input;
        return db.updateSong(id, data);
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return db.deleteSong(input.id);
      }),
  }),

  payments: router({
    submit: publicProcedure
      .input(z.object({
        userName: z.string().min(1),
        transId: z.string().min(1),
        amount: z.number().positive(),
      }))
      .mutation(({ input }) => db.submitPayment(input)),
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return db.getAllPayments();
    }),
    pending: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return db.getPendingPayments();
    }),
    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return db.approvePayment(input.id);
      }),
    reject: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user?.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        return db.rejectPayment(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
