import { type NextRequest, NextResponse } from "next/server";
import { apiGet } from "@/lib/api";
import type { HasilCari } from "@/lib/cari-shared";

// Pencarian situs publik untuk kotak "Cari" di bilah atas. Browser memanggil route ini; route ini
// meneruskan ke backend (/api/publik/cari) dari sisi server, jadi backend tetap tertutup dari publik.

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json([] satisfies HasilCari[]);
  try {
    const hasil = await apiGet<HasilCari[]>(`/publik/cari?q=${encodeURIComponent(q)}`);
    return NextResponse.json(hasil, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch {
    return NextResponse.json({ error: "Pencarian sedang tidak tersedia." }, { status: 503 });
  }
}
