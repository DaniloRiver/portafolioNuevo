import { NextResponse } from "next/server";
const namespace = "riv-dev";
const key = "portfolio-cms-visits";

function countApiUrl(action: "hit" | "get") {
  return `https://api.countapi.xyz/${action}/${namespace}/${key}`;
}

export async function GET() {
  try {
    const response = await fetch(countApiUrl("get"), { cache: "no-store" });
    const data = await response.json();
    return NextResponse.json({ count: Number(data.value ?? 0) });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}

export async function POST() {
  try {
    const response = await fetch(countApiUrl("hit"), { cache: "no-store" });
    const data = await response.json();
    return NextResponse.json({ count: Number(data.value ?? 0) });
  } catch {
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}
