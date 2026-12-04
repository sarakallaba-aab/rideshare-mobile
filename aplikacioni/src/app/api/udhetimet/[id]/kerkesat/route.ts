import { NextResponse } from "next/server";
import {
  dergoKerkesen,
  pranoKerkesen,
} from "@/lib/kerkesat";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
};

function pergjigju(rezultati: string) {
  const sukses = [
    "derguar",
    "ekziston",
    "pranuar",
  ].includes(rezultati);

  const statuset: Record<string, number> = {
    hyr: 401,
    ndaluar: 403,
    fushe: 400,
    nuk_lejohet: 409,
  };

  return NextResponse.json(
    { sukses, rezultati },
    {
      status: sukses ? 200 : statuset[rezultati] ?? 400,
      headers,
    }
  );
}

// Udhëtari dërgon kërkesën
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const rezultati = await dergoKerkesen(id);

    return pergjigju(rezultati);
  } catch (error) {
    console.error("Gabim gjatë dërgimit:", error);

    return NextResponse.json(
      { sukses: false, rezultati: "databaza" },
      { status: 500, headers }
    );
  }
}

// Shoferi pranon kërkesën
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const body = await request.json().catch(() => null);
    const kerkesaId = body?.kerkesaId;

    if (
      typeof kerkesaId !== "string" ||
      !/^\d{1,18}$/.test(kerkesaId)
    ) {
      return pergjigju("fushe");
    }

    const sql = getSql();

    const rows = await sql`
      SELECT id
      FROM kerkesat
      WHERE id = ${kerkesaId}::bigint
        AND udhetim_id = ${id}
    `;

    if (rows.length === 0) {
      return pergjigju("nuk_lejohet");
    }

    const rezultati = await pranoKerkesen(kerkesaId);

    return pergjigju(rezultati);
  } catch (error) {
    console.error("Gabim gjatë pranimit:", error);

    return NextResponse.json(
      { sukses: false, rezultati: "databaza" },
      { status: 500, headers }
    );
  }
}