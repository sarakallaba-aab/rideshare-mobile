import { NextResponse } from "next/server";
import {
  lexoNjoftimet,
  shenoSiLexuar,
} from "@/lib/njoftimet";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
};

// GET: Leximi i njoftimeve personale
export async function GET() {
  try {
    const gjendja = await lexoNjoftimet();

    if (!gjendja) {
      return NextResponse.json(
        {
          sukses: false,
          gabim: "Duhet të kyçesh.",
        },
        { status: 401, headers }
      );
    }

    return NextResponse.json(gjendja, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Gabim gjatë leximit të njoftimeve:", error);

    return NextResponse.json(
      {
        sukses: false,
        gabim: "Njoftimet nuk mund të lexohen.",
      },
      { status: 500, headers }
    );
  }
}

// PATCH: Shënimi i njoftimit si të lexuar
export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    const njoftimId = body?.njoftimId;

    if (
      typeof njoftimId !== "string" ||
      !/^\d{1,18}$/.test(njoftimId)
    ) {
      return NextResponse.json(
        {
          sukses: false,
          gabim: "ID-ja e njoftimit nuk është valide.",
        },
        { status: 400, headers }
      );
    }

    const rezultati = await shenoSiLexuar(njoftimId);

    if (rezultati === "hyr") {
      return NextResponse.json(
        {
          sukses: false,
          gabim: "Duhet të kyçesh.",
        },
        { status: 401, headers }
      );
    }

    if (rezultati === "fushe") {
      return NextResponse.json(
        {
          sukses: false,
          gabim: "Të dhënat nuk janë valide.",
        },
        { status: 400, headers }
      );
    }

    if (rezultati !== "lexuar") {
      return NextResponse.json(
        {
          sukses: false,
          gabim: "Njoftimi nuk ekziston ose nuk lejohet.",
        },
        { status: 404, headers }
      );
    }

    return NextResponse.json(
      {
        sukses: true,
        rezultati: "lexuar",
      },
      { status: 200, headers }
    );
  } catch (error) {
    console.error("Gabim gjatë përditësimit të njoftimit:", error);

    return NextResponse.json(
      {
        sukses: false,
        gabim: "Njoftimi nuk mund të përditësohet.",
      },
      { status: 500, headers }
    );
  }
}