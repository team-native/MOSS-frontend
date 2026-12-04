import http from "node:http";

const UPSTREAM_HOST = "service.gsmsv.site";
const UPSTREAM_PORT = 25147;
const UPSTREAM_TIMEOUT_MS = 8000;
const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function filterHopByHopHeaders(headers) {
  const filteredHeaders = { ...headers };
  const connectionHeader = filteredHeaders.connection;
  const connectionTokens = Array.isArray(connectionHeader)
    ? connectionHeader
    : [connectionHeader];

  for (const token of connectionTokens) {
    if (typeof token !== "string") {
      continue;
    }

    for (const headerName of token.split(",")) {
      filteredHeaders[headerName.trim().toLowerCase()] = undefined;
    }
  }

  for (const headerName of HOP_BY_HOP_HEADERS) {
    delete filteredHeaders[headerName];
  }

  for (const [headerName, value] of Object.entries(filteredHeaders)) {
    if (value === undefined) {
      delete filteredHeaders[headerName];
    }
  }

  return filteredHeaders;
}

export const config = {
  api: {
    bodyParser: false,
  },
};

function sendProxyError(res, error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("API proxy request failed", { message });

  if (res.destroyed) {
    return;
  }

  if (res.headersSent) {
    res.destroy();
    return;
  }

  res.writeHead(502, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ message: `프록시 오류: ${message}` }));
}

export default async function handler(req, res) {
  const incomingUrl = new URL(req.url || "/", "http://localhost");
  const incomingPath = incomingUrl.pathname.startsWith("/api/")
    ? incomingUrl.pathname.slice("/api".length)
    : incomingUrl.pathname === "/api"
      ? "/"
      : incomingUrl.pathname;
  const requestHeaders = filterHopByHopHeaders(req.headers);
  requestHeaders.host = `${UPSTREAM_HOST}:${UPSTREAM_PORT}`;

  try {
    await new Promise((resolve, reject) => {
      const upstreamRequest = http.request(
        {
          hostname: UPSTREAM_HOST,
          port: UPSTREAM_PORT,
          path: `${incomingPath}${incomingUrl.search}`,
          method: req.method || "GET",
          headers: requestHeaders,
        },
        (upstreamResponse) => {
          upstreamResponse.on("error", reject);
          upstreamResponse.on("aborted", () => {
            reject(new Error("Backend response was aborted."));
          });
          upstreamResponse.on("end", resolve);

          res.writeHead(
            upstreamResponse.statusCode || 502,
            filterHopByHopHeaders(upstreamResponse.headers),
          );
          upstreamResponse.pipe(res);
        },
      );

      upstreamRequest.setTimeout(UPSTREAM_TIMEOUT_MS, () => {
        upstreamRequest.destroy(
          new Error(`Backend request timed out after ${UPSTREAM_TIMEOUT_MS}ms.`),
        );
      });
      upstreamRequest.on("error", reject);
      req.on("error", reject);
      req.on("aborted", () => {
        upstreamRequest.destroy(new Error("Client request was aborted."));
      });
      res.on("error", reject);
      res.on("close", () => {
        if (!res.writableEnded) {
          upstreamRequest.destroy(new Error("Client connection was closed."));
        }
      });
      req.pipe(upstreamRequest);
    });
  } catch (error) {
    sendProxyError(res, error);
  }
}
