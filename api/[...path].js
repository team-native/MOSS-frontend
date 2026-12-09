import { Buffer } from "node:buffer";
import https from "node:https";
import http from "node:http";
import process from "node:process";

const BACKEND_URL =
  process.env.BACKEND_URL || "http://service.gsmsv.site:25147";
const UPSTREAM_TIMEOUT_MS = 9500;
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

function getResponseHeaders(headers, incomingPath) {
  const responseHeaders = filterHopByHopHeaders(headers);
  const normalizedPath = incomingPath.replace(/\/+$/, "");

  if (normalizedPath !== "/auth/login") {
    return responseHeaders;
  }

  const setCookies = Array.isArray(headers["set-cookie"])
    ? headers["set-cookie"]
    : [headers["set-cookie"]].filter(Boolean);

  const cookies = new Map();

  for (const setCookie of setCookies) {
    const cookiePair = setCookie.split(";", 1)[0];
    const separatorIndex = cookiePair.indexOf("=");
    if (separatorIndex < 1) continue;

    const name = cookiePair.slice(0, separatorIndex).trim().toLowerCase();
    const value = cookiePair.slice(separatorIndex + 1).trim();
    if (value) cookies.set(name.replace(/[^a-z0-9]/g, ""), value);
  }

  const findCookieToken = (names, matchesName) => {
    for (const name of names) {
      const token = cookies.get(name);
      if (token) return token;
    }

    for (const [name, token] of cookies) {
      if (matchesName(name)) return token;
    }

    return null;
  };
  const accessToken = findCookieToken([
    "accesstoken",
    "access",
    "authtoken",
    "bearertoken",
    "jwt",
    "authorization",
    "token",
  ], (name) =>
    (name.includes("access") && name.includes("token")) ||
    (name.includes("auth") && name.includes("token")));
  const refreshToken = findCookieToken([
    "refreshtoken",
    "refresh",
    "refreshjwt",
  ], (name) => name.includes("refresh") && name.includes("token"));

  if (accessToken) {
    responseHeaders["x-auth-access-token"] = accessToken;
  }
  if (refreshToken) {
    responseHeaders["x-auth-refresh-token"] = refreshToken;
  }

  return responseHeaders;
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

  try {
    const backendUrl = new URL(BACKEND_URL);
    const upstreamProtocol =
      backendUrl.protocol === "https:"
        ? https
        : backendUrl.protocol === "http:"
          ? http
          : null;

    if (!upstreamProtocol) {
      throw new Error("BACKEND_URL must use HTTP or HTTPS.");
    }

    const backendBasePath = backendUrl.pathname.replace(/\/+$/, "");
    requestHeaders.host = backendUrl.host;
    requestHeaders["bypass-tunnel-reminder"] = "true";
    requestHeaders["accept-encoding"] = "identity";

    await new Promise((resolve, reject) => {
      const upstreamRequest = upstreamProtocol.request(
        {
          hostname: backendUrl.hostname,
          port: backendUrl.port || undefined,
          path: `${backendBasePath}${incomingPath}${incomingUrl.search}`,
          method: req.method || "GET",
          headers: requestHeaders,
        },
        (upstreamResponse) => {
          const responseChunks = [];
          upstreamResponse.on("error", reject);
          upstreamResponse.on("aborted", () => {
            reject(new Error("Backend response was aborted."));
          });
          upstreamResponse.on("data", (chunk) => responseChunks.push(chunk));
          upstreamResponse.on("end", () => {
            const statusCode = upstreamResponse.statusCode || 502;
            const responseBody = Buffer.concat(responseChunks);
            const responseText = responseBody.toString("utf8");
            let isJson = false;

            if (responseText) {
              try {
                JSON.parse(responseText);
                isJson = true;
              } catch {
                isJson = false;
              }
            }

            const hasNoBody =
              req.method === "HEAD" ||
              statusCode === 204 ||
              statusCode === 304;

            if (hasNoBody) {
              res.writeHead(
                statusCode,
                getResponseHeaders(
                  upstreamResponse.headers,
                  incomingPath,
                ),
              );
              res.end();
              resolve();
              return;
            }

            if (incomingPath.replace(/\/+$/, "") === "/auth/login") {
              res.writeHead(
                statusCode,
                getResponseHeaders(upstreamResponse.headers, incomingPath),
              );
              res.end(responseBody);
              resolve();
              return;
            }

            if (statusCode >= 400 || !isJson) {
              const errorBody = Buffer.from(
                JSON.stringify({
                  message: `HTTP ${statusCode}: ${responseText.slice(0, 200)}`,
                }),
              );
              const responseHeaders = getResponseHeaders(
                upstreamResponse.headers,
                incomingPath,
              );
              delete responseHeaders["content-encoding"];
              delete responseHeaders["content-length"];
              delete responseHeaders["content-range"];
              delete responseHeaders["accept-ranges"];
              responseHeaders["content-type"] =
                "application/json; charset=utf-8";
              responseHeaders["content-length"] = errorBody.length;

              res.writeHead(statusCode, responseHeaders);
              res.end(errorBody);
              resolve();
              return;
            }

            res.writeHead(
              statusCode,
              getResponseHeaders(
                upstreamResponse.headers,
                incomingPath,
              ),
            );
            res.end(responseBody);
            resolve();
          });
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
