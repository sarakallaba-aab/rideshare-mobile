import { NextResponse } from "next/server";
import {
  dergoKerkesen,
  pranoKerkesen,
} from "@/lib/kerkesat";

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
    {
      sukses,
      rezultati,
    },
    {
      status: sukses
        ? 200
        : statuset[rezultati] ?? 400,
      headers,
    }
  );
}

// Udhëtari dërgon kërkesën
export async function POST(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;

    const rezultati = await dergoKerkesen(id);

    return pergjigju(rezultati);
  } catch (error) {
    console.error(
      "Gabim gjatë dërgimit:",
      error
    );

    return NextResponse.json(
      {
        sukses: false,
        rezultati: "databaza",
      },
      {
        status: 500,
        headers,
      }
    );
  }
}

// Java 12 – Pranimi i sigurt nga shoferi
export async function PATCH(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await params;

    const body = await request
      .json()
      .catch(() => null);

    const kerkesaId =
      typeof body?.kerkesaId === "string"
        ? body.kerkesaId
        : "";

    const rezultati = await pranoKerkesen(
      id,
      kerkesaId
    );

    return pergjigju(rezultati);
  } catch (error) {
    console.error(
      "Gabim gjatë pranimit:",
      error
    );

    return NextResponse.json(
      {
        sukses: false,
        rezultati: "databaza",
      },
      {
        status: 500,
        headers,
      }
    );
  }
}