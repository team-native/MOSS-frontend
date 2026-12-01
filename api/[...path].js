import http from "node:http";

const UPSTREAM_HOST = "service.gsmsv.site";
const UPSTREAM_PORT = 25147;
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

export default async function handler(req, res) {
  const incomingUrl = new URL(req.url || "/", "http://localhost");
  const incomingPath = incomingUrl.pathname.startsWith("/api/")
    ? incomingUrl.pathname.slice("/api".length)
    : incomingUrl.pathname === "/api"
      ? "/"
      : incomingUrl.pathname;
  const requestHeaders = filterHopByHopHeaders(req.headers);
  requestHeaders.host = `${UPSTREAM_HOST}:${UPSTREAM_PORT}`;

  const upstreamRequest = http.request(
    {
      hostname: UPSTREAM_HOST,
      port: UPSTREAM_PORT,
      path: `${incomingPath}${incomingUrl.search}`,
      method: req.method || "GET",
      headers: requestHeaders,
    },
    (upstreamResponse) => {
      res.writeHead(
        upstreamResponse.statusCode || 502,
        filterHopByHopHeaders(upstreamResponse.headers),
      );
      upstreamResponse.pipe(res);
    },
  );

  upstreamRequest.on("error", (error) => {
    console.error("API proxy upstream connection failed", {
      method: req.method,
      code: error.code,
    });

    if (res.headersSent) {
      res.destroy();
      return;
    }

    res.writeHead(502, { "content-type": "application/json; charset=utf-8" });
    res.end(
      JSON.stringify({
        success: false,
        message: "백엔드에 연결할 수 없습니다.",
      }),
    );
  });

  req.on("aborted", () => upstreamRequest.destroy());
  res.on("close", () => {
    if (!res.writableEnded) {
      upstreamRequest.destroy();
    }
  });
  req.pipe(upstreamRequest);
}
