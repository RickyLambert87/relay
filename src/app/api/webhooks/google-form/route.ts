import { type NextRequest, NextResponse } from "next/server";
import { NodeType } from "@/generated/prisma";
import { sendWorkflowExecution } from "@/inngest/utils";
import prisma from "@/lib/db";
import { timingSafeTokenEqual } from "@/lib/webhook-auth";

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

    const expectedSecret = process.env.GOOGLE_FORM_WEBHOOK_SECRET?.trim();
    if (!expectedSecret) {
      return NextResponse.json(
        {
          success: false,
          error: "Google Form webhook secret is not configured on this server",
        },
        { status: 503 },
      );
    }

    const providedSecret =
      request.headers.get("x-relay-secret") || url.searchParams.get("token");

    if (!timingSafeTokenEqual(providedSecret, expectedSecret)) {
      return NextResponse.json(
        { success: false, error: "Invalid webhook secret token" },
        { status: 401 },
      );
    }

    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Payload too large" },
        { status: 413 },
      );
    }

    const workflow = await prisma.workflow.findFirst({
      where: {
        id: workflowId,
        nodes: {
          some: { type: NodeType.GOOGLE_FORM_TRIGGER },
        },
      },
      select: { id: true },
    });

    if (!workflow) {
      return NextResponse.json(
        {
          success: false,
          error: "Workflow with Google Form trigger not found",
        },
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

    const formData = {
      formId: body.formId,
      formTitle: body.formTitle,
      responseId: body.responseId,
      timestamp: body.timestamp,
      respondentEmail: body.respondentEmail,
      responses: body.responses,
      raw: body,
    };

    await sendWorkflowExecution({
      workflowId: workflow.id,
      initialData: {
        googleForm: formData,
      },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Google form webhook error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process Google Form submission" },
      { status: 500 },
    );
  }
}
