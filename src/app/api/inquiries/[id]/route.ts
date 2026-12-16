import { NextResponse } from "next/server";
import { z } from "zod";
import { getInquiryByIdOrCode, updateInquiry } from "@/lib/store";

const patchSchema = z.object({
  status: z.enum(["new", "reviewing", "scoped", "archived"]).optional(),
  internalNotes: z.string().max(2000).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const inquiry = await getInquiryByIdOrCode(id);
  if (!inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }
  return NextResponse.json({ inquiry });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await updateInquiry(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ inquiry: updated });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body" },
      { status: 400 }
    );
  }
}

