// Lightweight health check.
// This streaming app is fully localStorage-backed, so there is no database
// dependency to verify here — we just confirm the server is alive.
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({
    ok: true,
    service: "nova-stream",
    time: new Date().toISOString(),
  });
}
