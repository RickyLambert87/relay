import { type NextRequest, NextResponse } from "next/server";
import { NodeType } from "@/generated/prisma";
import { sendWorkflowExecution } from "@/inngest/utils";
import prisma from "@/lib/db";
import { verifyStripeSignature } from "@/lib/webhook-auth";

const MAX_BODY_BYTES = 256 * 1024;

export async function POST(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const workflowId = url.searchParams.get("workflowId");

    if (!workflowId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required query parameter: workflowId",
        },
        { status: 400 },
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return NextResponse.json(
        {
          success: false,
          error: "Stripe webhook secret is not configured on this server",
        },
        { status: 503 },
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Payload too large" },
        { status: 413 },
      );
    }

    const signatureHeader = request.headers.get("stripe-signature");
    if (!verifyStripeSignature(rawBody, signatureHeader, webhookSecret)) {
      return NextResponse.json(
        { success: false, error: "Invalid Stripe webhook signature" },
        { status: 401 },
      );
    }

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: workflowId,
        nodes: {
          some: { type: NodeType.STRIPE_TRIGGER },
        },
      },
      select: { id: true },
    });

    if (!workflow) {
      return NextResponse.json(
        { success: false, error: "Workflow with Stripe trigger not found" },
        { status: 404 },
      );
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const dataObj =
      typeof body.data === "object" && body.data !== null
        ? ((body.data as Record<string, unknown>).object as
            | Record<string, unknown>
            | undefined)
        : undefined;

    const stripeData = {
      eventId: body.id,
      eventType: body.type,
      timestamp: body.created,
      livemode: body.livemode,
      amount: dataObj?.amount ?? dataObj?.amount_total ?? null,
      currency: dataObj?.currency ?? null,
      customerId: dataObj?.customer ?? null,
      raw: dataObj ?? null,
    };

    await sendWorkflowExecution({
      workflowId: workflow.id,
      initialData: {
        stripe: stripeData,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process Stripe event" },
      { status: 500 },
    );
  }
}
