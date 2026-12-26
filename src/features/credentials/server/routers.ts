import z from "zod";
import { PAGINATION } from "@/config/constants";
import { CredentialType } from "@/generated/prisma";
import prisma from "@/lib/db";
import { encrypt } from "@/lib/encryption";
import { assertLoopbackUrl } from "@/lib/ssrf";
import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";

const credentialPublicSelect = {
  id: true,
  name: true,
  type: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
} as const;

export const credentialsRouter = createTRPCRouter({
  create: premiumProcedure
    .input(
      z.object({
        name: z.string().trim().min(1, "Name is required").max(120),
        type: z.nativeEnum(CredentialType),
        value: z.string().trim().min(1, "Value is required"),
      }),
    )
    .mutation(({ ctx, input }) => {
      const { name, value, type } = input;

      if (type === CredentialType.LOCAL_AI) {
        assertLoopbackUrl(value);
      }

      return prisma.credential.create({
        data: {
          name,
          userId: ctx.auth.user.id,
          type,
          value: encrypt(value),
        },
        select: credentialPublicSelect,
      });
    }),
  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      return prisma.credential.delete({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
        select: credentialPublicSelect,
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().trim().min(1, "Name is required").max(120),
        type: z.nativeEnum(CredentialType),
        // Leave blank to preserve the existing encrypted secret without double-encrypting
        value: z.string().trim().optional(),
      }),
    )
    .mutation(({ ctx, input }) => {
      const { id, name, type, value } = input;

      const updateData: {
        name: string;
        type: CredentialType;
        value?: string;
      } = {
        name,
        type,
      };

      if (value && value.length > 0) {
        if (type === CredentialType.LOCAL_AI) {
          assertLoopbackUrl(value);
        }
        updateData.value = encrypt(value);
      }

      return prisma.credential.update({
        where: { id, userId: ctx.auth.user.id },
        data: updateData,
        select: credentialPublicSelect,
      });
    }),
  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(({ ctx, input }) => {
      return prisma.credential.findUniqueOrThrow({
        where: { id: input.id, userId: ctx.auth.user.id },
        select: credentialPublicSelect,
      });
    }),
  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().int().min(1).default(PAGINATION.DEFAULT_PAGE),
        pageSize: z
          .number()
          .int()
          .min(PAGINATION.MIN_PAGE_SIZE)
          .max(PAGINATION.MAX_PAGE_SIZE)
          .default(PAGINATION.DEFAULT_PAGE_SIZE),
        search: z.string().default(""),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { page, pageSize, search } = input;

      const [items, totalCount] = await Promise.all([
        prisma.credential.findMany({
          skip: (page - 1) * pageSize,
          take: pageSize,
          where: {
            userId: ctx.auth.user.id,
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
          orderBy: {
            updatedAt: "desc",
          },
          select: credentialPublicSelect,
        }),
        prisma.credential.count({
          where: {
            userId: ctx.auth.user.id,
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        }),
      ]);

      const totalPages = Math.ceil(totalCount / pageSize);
      const hasNextPage = page < totalPages;
      const hasPreviousPage = page > 1;

      return {
        items,
        page,
        pageSize,
        totalCount,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      };
    }),
  getByType: protectedProcedure
    .input(
      z.object({
        type: z.nativeEnum(CredentialType),
      }),
    )
    .query(({ input, ctx }) => {
      const { type } = input;

      return prisma.credential.findMany({
        where: { type, userId: ctx.auth.user.id },
        orderBy: {
          updatedAt: "desc",
        },
        select: credentialPublicSelect,
      });
    }),
});
