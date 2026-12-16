import { NextResponse } from "next/server";
import { z } from "zod";
import { architectInputSchema } from "@/lib/architect";
import { createInquiry, listInquiries } from "@/lib/store";

const createInquirySchema = z.object({
  contact: z.object({
    name: z.string().trim().min(2, "Name is required").max(100),
    email: z.string().trim().email("Valid work email is required"),
    company: z.string().trim().min(2, "Company or organization is required").max(120),
    role: z.string().trim().max(80).optional(),
  }),
  input: architectInputSchema,
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status")?.toLowerCase();
  const query = searchParams.get("q")?.trim().toLowerCase();

  let inquiries = await listInquiries();

  if (statusFilter && statusFilter !== "all") {
    inquiries = inquiries.filter((item) => item.status === statusFilter);
  }

  if (query) {
    inquiries = inquiries.filter(
      (item) =>
        item.trackingCode.toLowerCase().includes(query) ||
        item.contact.name.toLowerCase().includes(query) ||
        item.contact.company.toLowerCase().includes(query) ||
        item.input.projectGoal.toLowerCase().includes(query)
    );
  }

  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry(parsed.data);
    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body" },
      { status: 400 }
    );
  }
}

