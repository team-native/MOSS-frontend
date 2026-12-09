const ACCESS_TOKEN_KEY = "moss-access-token";
const REFRESH_TOKEN_KEY = "moss-refresh-token";
const AUTHENTICATED_KEY = "moss-authenticated";
const USER_ROLE_KEY = "moss-user-role";
const ACCOUNT_ROLE_PREFIX = "moss-account-role:";

function normalizeRole(role) {
  return role === "STUDENT" || role === "BUSINESS" ? role : null;
}

function getAccountRoleKey(email) {
  return `${ACCOUNT_ROLE_PREFIX}${encodeURIComponent(email.trim().toLowerCase())}`;
}

function normalizeTokenKey(key) {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeTokenValue(value) {
  const trimmedValue = value.trim();
  const schemeToken = trimmedValue.match(/^(?:Bearer|Token|JWT)\s+(.+)$/i)?.[1];
  if (schemeToken) return schemeToken.trim();
  return /^(?:Bearer|Token|JWT)$/i.test(trimmedValue) ? "" : trimmedValue;
}

function findTokenByKey(value, key) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const token = findTokenByKey(item, key);
      if (token) return token;
    }
    return null;
  }

  if (!value || typeof value !== "object") {
    return null;
  }

  for (const [field, fieldValue] of Object.entries(value)) {
    const normalizedField = normalizeTokenKey(field);
    const matchesKey =
      normalizedField === key ||
      (key === "accesstoken" &&
        normalizedField.includes("access") &&
        normalizedField.includes("token")) ||
      (key === "refreshtoken" &&
        normalizedField.includes("refresh") &&
        normalizedField.includes("token")) ||
      (key === "jwt" &&
        normalizedField.includes("jwt") &&
        !normalizedField.includes("refresh"));

    if (
      matchesKey &&
      typeof fieldValue === "string" &&
      fieldValue.trim()
    ) {
      return normalizeTokenValue(fieldValue);
    }
  }

  for (const fieldValue of Object.values(value)) {
    const token = findTokenByKey(fieldValue, key);
    if (token) return token;
  }

  return null;
}

function findToken(value, keys) {
  for (const key of keys) {
    const token = findTokenByKey(value, key);
    if (token) return token;
  }
  return null;
}

function readHeaderToken(headers, names) {
  for (const name of names) {
    const value = headers.get(name)?.trim();
    if (!value) continue;

    const schemeToken = value.match(/^(?:Bearer|Token|JWT)\s+(.+)$/i)?.[1];
    if (schemeToken?.trim()) return schemeToken.trim();
    if (!/\s/.test(value)) {
      const normalizedValue = normalizeTokenValue(value);
      if (normalizedValue) return normalizedValue;
    }
  }
  return null;
}

function listJsonKeys(value, path = "", keys = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) =>
      listJsonKeys(item, `${path}[${index}]`, keys),
    );
    return keys;
  }

  if (!value || typeof value !== "object") {
    return keys;
  }

  for (const [key, nestedValue] of Object.entries(value)) {
    const keyPath = path ? `${path}.${key}` : key;
    keys.push(keyPath);
    listJsonKeys(nestedValue, keyPath, keys);
  }
  return keys;
}

function hasMessage(value) {
  if (Array.isArray(value)) {
    return value.some(hasMessage);
  }

  if (!value || typeof value !== "object") {
    return false;
  }

  return Object.entries(value).some(
    ([key, fieldValue]) =>
      (key.toLowerCase() === "message" &&
        typeof fieldValue === "string" &&
        Boolean(fieldValue.trim())) ||
      hasMessage(fieldValue),
  );
}

export function extractLoginTokens({ data, rawData, headers, status }) {
  const responseData = [rawData, data];
  const accessToken =
    findToken(responseData, [
      "accesstoken",
      "access",
      "authtoken",
      "bearertoken",
      "authorization",
      "token",
      "jwt",
    ]) ||
    readHeaderToken(headers, [
      "x-auth-access-token",
      "x-access-token",
      "access-token",
      "access_token",
      "authorization",
    ]);
  const refreshToken =
    findToken(responseData, ["refreshtoken", "refresh", "refreshjwt"]) ||
    readHeaderToken(headers, [
      "x-auth-refresh-token",
      "x-refresh-token",
      "refresh-token",
      "refresh_token",
    ]);

  if (!accessToken || !refreshToken) {
    if (
      status === 200 &&
      hasMessage(rawData) &&
      headers.get("x-authenticated-session") === "true"
    ) {
      return { authenticated: true };
    }

    const jsonKeys = listJsonKeys(rawData);
    const responseHeaders = Array.from(headers.keys());
    const details = [
      `응답 JSON 키: ${jsonKeys.join(", ") || "(없음)"}`,
      `응답 헤더 키: ${responseHeaders.join(", ") || "(없음)"}`,
    ].join("; ");
    throw new Error(`로그인 응답에 인증 토큰이 없습니다. ${details}`);
  }

  return { accessToken, refreshToken, authenticated: true };
}

export function saveAccountRole(email, role) {
  const normalizedRole = normalizeRole(role);
  if (!email?.trim() || !normalizedRole) {
    throw new Error("계정 이메일 또는 역할 정보가 올바르지 않습니다.");
  }
  localStorage.setItem(getAccountRoleKey(email), normalizedRole);
}

export function getAccountRole(email) {
  if (!email?.trim()) return null;
  return normalizeRole(localStorage.getItem(getAccountRoleKey(email)));
}

export function getUserRole() {
  return normalizeRole(
    localStorage.getItem(USER_ROLE_KEY) ||
      sessionStorage.getItem(USER_ROLE_KEY),
  );
}

export function isAuthenticated() {
  return Boolean(
    getAccessToken() ||
      localStorage.getItem(AUTHENTICATED_KEY) === "true" ||
      sessionStorage.getItem(AUTHENTICATED_KEY) === "true",
  );
}

export function getAccessToken() {
  return (
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    sessionStorage.getItem(ACCESS_TOKEN_KEY)
  );
}

export function startSession(
  rememberMe,
  { accessToken, refreshToken, authenticated = false, role },
) {
  if ((!accessToken || !refreshToken) && !authenticated) {
    throw new Error("로그인 응답에 인증 토큰이 없습니다.");
  }

  const activeStorage = rememberMe ? localStorage : sessionStorage;
  const inactiveStorage = rememberMe ? sessionStorage : localStorage;

  inactiveStorage.removeItem(ACCESS_TOKEN_KEY);
  inactiveStorage.removeItem(REFRESH_TOKEN_KEY);
  inactiveStorage.removeItem(AUTHENTICATED_KEY);
  if (accessToken && refreshToken) {
    activeStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    activeStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    activeStorage.removeItem(ACCESS_TOKEN_KEY);
    activeStorage.removeItem(REFRESH_TOKEN_KEY);
  }
  activeStorage.setItem(AUTHENTICATED_KEY, "true");

  inactiveStorage.removeItem(USER_ROLE_KEY);
  const normalizedRole = normalizeRole(role);
  if (normalizedRole) {
    activeStorage.setItem(USER_ROLE_KEY, normalizedRole);
  } else {
    activeStorage.removeItem(USER_ROLE_KEY);
  }
}

export function endSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(AUTHENTICATED_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(AUTHENTICATED_KEY);
  localStorage.removeItem(USER_ROLE_KEY);
  sessionStorage.removeItem(USER_ROLE_KEY);
}
