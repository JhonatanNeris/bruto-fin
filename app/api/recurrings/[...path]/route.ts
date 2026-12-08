import { NextRequest } from "next/server";
import { proxyToBackend } from "@/services/proxy";

type Context = { params: Promise<{ path: string[] }> };

async function handle(req: NextRequest, context: Context) {
    const { path } = await context.params;
    const joined = path.map(encodeURIComponent).join("/");
    return proxyToBackend(req, `/RecurringTransactions/${joined}`);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
