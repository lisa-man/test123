import { NextResponse } from "next/server";

import { getServicesWithFallback } from "@/src/lib/data";

export async function GET() {
  const services = await getServicesWithFallback();
  return NextResponse.json({ services });
}
