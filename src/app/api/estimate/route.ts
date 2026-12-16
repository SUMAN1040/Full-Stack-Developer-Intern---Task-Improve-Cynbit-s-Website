import { NextResponse } from "next/server";
import { architectInputSchema, generateArchitectureBlueprint } from "@/lib/architect";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = architectInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid architecture input",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const blueprint = generateArchitectureBlueprint(parsed.data);
    return NextResponse.json({ blueprint });
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON request body" },
      { status: 400 }
    );
  }
}

