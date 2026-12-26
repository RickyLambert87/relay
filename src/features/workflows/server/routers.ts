import { createId } from "@paralleldrive/cuid2";
import { TRPCError } from "@trpc/server";
import type { Edge, Node } from "@xyflow/react";
import { generateSlug } from "random-word-slugs";
import z from "zod";
import { PAGINATION } from "@/config/constants";
import { NodeType } from "@/generated/prisma";
import { sendWorkflowExecution } from "@/inngest/utils";
import prisma from "@/lib/db";
import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";

export const workflowsRouter = createTRPCRouter({
  execute: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
      });

      await sendWorkflowExecution({
        workflowId: input.id,
      });

      return workflow;
    }),
  create: premiumProcedure.mutation(({ ctx }) => {
    return prisma.workflow.create({
      data: {
        name: generateSlug(3),
        userId: ctx.auth.user.id,
        nodes: {
          create: {
            type: NodeType.INITIAL,
            position: { x: 0, y: 0 },
            name: NodeType.INITIAL,
          },
        },
      },
    });
  }),
  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ ctx, input }) => {
      return prisma.workflow.delete({
        where: {
          id: input.id,
          userId: ctx.auth.user.id,
        },
      });
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        nodes: z.array(
          z.object({
            id: z.string().min(1),
            type: z.nativeEnum(NodeType),
            position: z.object({ x: z.number(), y: z.number() }),
            data: z.record(z.string(), z.unknown()).optional(),
          }),
        ),
        edges: z.array(
          z.object({
            source: z.string().min(1),
            target: z.string().min(1),
            sourceHandle: z.string().nullish(),
            targetHandle: z.string().nullish(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, nodes, edges } = input;

      const workflow = await prisma.workflow.findUniqueOrThrow({
        where: { id, userId: ctx.auth.user.id },
      });

      // Verify any referenced credential IDs belong to the current user
      const requestedCredIds = Array.from(
        new Set(
          nodes
            .map((n) =>
              typeof n.data?.credentialId === "string" &&
              n.data.credentialId.length > 0
                ? n.data.credentialId
                : null,
            )
            .filter((cid): cid is string => Boolean(cid)),
        ),
      );

      const ownedCreds = requestedCredIds.length
        ? await prisma.credential.findMany({
            where: {
              id: { in: requestedCredIds },
              userId: ctx.auth.user.id,
            },
            select: { id: true },
          })
        : [];
      const ownedCredIdSet = new Set(ownedCreds.map((c) => c.id));

      return await prisma.$transaction(async (tx) => {
        // Guard against cross-workflow primary key collisions by remapping any foreign node IDs
        const submittedIds = nodes.map((n) => n.id);
        const collidingForeignNodes = submittedIds.length
          ? await tx.node.findMany({
              where: {
                id: { in: submittedIds },
                workflowId: { not: id },
              },
              select: { id: true },
            })
          : [];

        const idRemap = new Map<string, string>();
        for (const foreign of collidingForeignNodes) {
          idRemap.set(foreign.id, createId());
        }

        const resolveNodeId = (rawId: string) => idRemap.get(rawId) ?? rawId;
        const validNodeIds = new Set(nodes.map((n) => resolveNodeId(n.id)));

        await tx.node.deleteMany({
          where: { workflowId: id },
        });

        if (nodes.length > 0) {
          await tx.node.createMany({
            data: nodes.map((node) => {
              const rawCredId =
                typeof node.data?.credentialId === "string"
                  ? node.data.credentialId
                  : undefined;
              const safeCredId =
                rawCredId && ownedCredIdSet.has(rawCredId) ? rawCredId : null;

              return {
                id: resolveNodeId(node.id),
                workflowId: id,
                name: node.type,
                type: node.type,
                position: node.position,
                data: (node.data || {}) as object,
                credentialId: safeCredId,
              };
            }),
          });
        }

        // Deduplicate & validate edges before insertion
        const seenEdges = new Set<string>();
        const cleanEdges = [];
        for (const edge of edges) {
          const fromNodeId = resolveNodeId(edge.source);
          const toNodeId = resolveNodeId(edge.target);
          if (
            !validNodeIds.has(fromNodeId) ||
            !validNodeIds.has(toNodeId) ||
            fromNodeId === toNodeId
          ) {
            continue;
          }
          const fromOutput = edge.sourceHandle || "main";
          const toInput = edge.targetHandle || "main";
          const dedupeKey = `${fromNodeId}::${toNodeId}::${fromOutput}::${toInput}`;
          if (seenEdges.has(dedupeKey)) {
            continue;
          }
          seenEdges.add(dedupeKey);
          cleanEdges.push({
            workflowId: id,
            fromNodeId,
            toNodeId,
            fromOutput,
            toInput,
          });
        }

        if (cleanEdges.length > 0) {
          await tx.connection.createMany({
            data: cleanEdges,
          });
        }

        await tx.workflow.update({
          where: { id },
          data: { updatedAt: new Date() },
        });

        return workflow;
      });
    }),
  updateName: protectedProcedure
    .input(
      z.object({ id: z.string(), name: z.string().trim().min(1).max(140) }),
    )
    .mutation(({ ctx, input }) => {
      return prisma.workflow.update({
        where: { id: input.id, userId: ctx.auth.user.id },
        data: { name: input.name },
      });
    }),
  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const workflow = await prisma.workflow.findUnique({
        where: { id: input.id, userId: ctx.auth.user.id },
        include: { nodes: true, connections: true },
      });

      if (!workflow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      const nodes: Node[] = workflow.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position as { x: number; y: number },
        data: (node.data as Record<string, unknown>) || {},
      }));

      const edges: Edge[] = workflow.connections.map((connection) => ({
        id: connection.id,
        source: connection.fromNodeId,
        target: connection.toNodeId,
        sourceHandle: connection.fromOutput,
        targetHandle: connection.toInput,
      }));

      return {
        id: workflow.id,
        name: workflow.name,
        nodes,
        edges,
      };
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
        prisma.workflow.findMany({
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
        }),
        prisma.workflow.count({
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
});
