import { getAccessToken } from "../auth/session";
import { mockApiRequest } from "./mock";

export async function apiRequest(
  path,
  { body, headers, includeResponseMetadata = false, ...options } = {},
) {
  const USE_MOCK = false;

  if (USE_MOCK) {
    const result = await mockApiRequest(path, { body, ...options });
    return includeResponseMetadata
      ? {
          data: result,
          rawData: result,
          headers: new Headers(),
          status: 200,
          ok: true,
        }
      : result;
  }

  const requestHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const accessToken = getAccessToken();
  if (accessToken) {
    requestHeaders.set("Authorization", `Bearer ${accessToken}`);
  }

  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      credentials: options.credentials || "same-origin",
      headers: requestHeaders,
      body: body === undefined || isFormData ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "백엔드에 연결할 수 없습니다. 서버 상태를 확인해 주세요.",
        { cause: error },
      );
    }
    throw error;
  }

  const responseText = await response.text();
  let result;
  const isLoginRequest = path.split("?")[0] === "/auth/login";

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      if (isLoginRequest && !response.ok) {
        console.error("Login API error response body:", responseText);
      }
      throw new Error(
        `서버 응답을 읽을 수 없습니다 (HTTP ${response.status}): ${responseText}`,
      );
    }
  }

  if (!response.ok || result?.success === false) {
    if (isLoginRequest) {
      console.error("Login API error response body:", responseText);
    }
    throw new Error(
      result?.message || `요청에 실패했습니다 (${response.status}).`,
    );
  }

  const data = result && Object.hasOwn(result, "data") ? result.data : result;
  return includeResponseMetadata
    ? {
        data,
        rawData: result,
        headers: response.headers,
        status: response.status,
        ok: response.ok,
      }
    : data;
}

export function getAssetUrl(path) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(path)) {
    return path;
  }

  if (path === "/api" || path.startsWith("/api/")) {
    return path;
  }

  return `/api${path.startsWith("/") ? path : `/${path}`}`;
}
