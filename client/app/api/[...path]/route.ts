import type { NextRequest } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Same-origin deployment bridge. All application logic remains in Express/server.
async function handle(req: NextRequest) {
  try {
    const [{ app }, { default: serverless }] = await Promise.all([
      import("../../../../server/src/app"),
      import("serverless-http"),
    ]);
    const handler = serverless(app, {
      binary: [
        "image/*",
        "application/pdf",
        "application/octet-stream",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
    });
    const bytes = Buffer.from(await req.arrayBuffer());
    const result: any = await handler(
      {
        httpMethod: req.method,
        path: req.nextUrl.pathname,
        headers: Object.fromEntries(req.headers),
        queryStringParameters: Object.fromEntries(req.nextUrl.searchParams),
        multiValueQueryStringParameters: Object.fromEntries(
          Array.from(new Set(req.nextUrl.searchParams.keys())).map((k) => [
            k,
            req.nextUrl.searchParams.getAll(k),
          ]),
        ),
        body: bytes.length ? bytes.toString("base64") : null,
        isBase64Encoded: true,
        requestContext: {
          identity: {
            sourceIp:
              req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
              "127.0.0.1",
          },
        },
      },
      {},
    );
    const headers = new Headers(result.headers || {});
    for (const [key, values] of Object.entries(
      result.multiValueHeaders || {},
    )) {
      headers.delete(key);
      for (const value of values as string[]) headers.append(key, value);
    }
    return new Response(
      result.isBase64Encoded
        ? Buffer.from(result.body || "", "base64")
        : result.body,
      { status: result.statusCode, headers },
    );
  } catch (e) {
    console.error(
      "API unavailable:",
      e instanceof Error ? e.message : "Configuration error",
    );
    return Response.json(
      {
        error:
          "The server is not configured or is unavailable. Ask an administrator to check deployment settings.",
      },
      { status: 503 },
    );
  }
}
export {
  handle as GET,
  handle as POST,
  handle as PUT,
  handle as PATCH,
  handle as DELETE,
  handle as OPTIONS,
  handle as HEAD,
};
