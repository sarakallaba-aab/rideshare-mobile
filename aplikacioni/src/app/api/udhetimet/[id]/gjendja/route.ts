import { NextResponse } from "next/server";
import { lexoGjendjen } from "@/lib/kerkesat";
import { profiliIm } from "@/lib/lejet";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const profili = await profiliIm();

    if (!profili) {
      return NextResponse.json(
        { gabim: "Nuk je i kyçur." },
        { status: 401, headers }
      );
    }

    const { id } = await params;

    if (!id || id.length > 100) {
      return NextResponse.json(
        { gabim: "ID e pavlefshme." },
        { status: 400, headers }
      );
    }

    const gjendja = await lexoGjendjen(id);

    if (!gjendja) {
      return NextResponse.json(
        { gabim: "Udhëtimi nuk u gjet." },
        { status: 404, headers }
      );
    }

    return NextResponse.json(gjendja, { headers });
  } catch (error) {
    console.error("Gabim gjatë leximit të gjendjes:", error);

    return NextResponse.json(
      { gabim: "Gjendja nuk mund të përditësohet." },
      { status: 500, headers }
    );
  }
}