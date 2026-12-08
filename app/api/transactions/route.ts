import { NextRequest } from "next/server";
import { proxyToBackend } from "@/services/proxy";

export async function GET(req: NextRequest) {
    return proxyToBackend(req, "/Transaction");
}

export async function POST(req: NextRequest) {
    return proxyToBackend(req, "/Transaction");
}
