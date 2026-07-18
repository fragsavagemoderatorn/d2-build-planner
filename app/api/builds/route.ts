import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  const body = await req.json();
  const { name, data } = body as { name: string; data: unknown };

  if (!data) {
    return new NextResponse("Missing build data.", { status: 400 });
  }

  const slug = nanoid(8);
  const edit_token = nanoid(24);

  const { error } = await supabaseAdmin.from("builds").insert({
    slug,
    name: name?.trim() || "Untitled build",
    data,
    edit_token,
  });

  if (error) {
    return new NextResponse(error.message, { status: 500 });
  }

  return NextResponse.json({ slug });
}
