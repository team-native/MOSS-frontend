const ACCESS_TOKEN_KEY = "moss-access-token";
const REFRESH_TOKEN_KEY = "moss-refresh-token";
const USER_ROLE_KEY = "moss-user-role";
const ACCOUNT_ROLE_PREFIX = "moss-account-role:";

function normalizeRole(role) {
  return role === "STUDENT" || role === "BUSINESS" ? role : null;
}

function getAccountRoleKey(email) {
  return `${ACCOUNT_ROLE_PREFIX}${encodeURIComponent(email.trim().toLowerCase())}`;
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
  return Boolean(getAccessToken());
}

export function getAccessToken() {
  return (
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    sessionStorage.getItem(ACCESS_TOKEN_KEY)
  );
}

export function startSession(rememberMe, { accessToken, refreshToken, role }) {
  if (!accessToken || !refreshToken) {
    throw new Error("로그인 응답에 인증 토큰이 없습니다.");
  }

  const activeStorage = rememberMe ? localStorage : sessionStorage;
  const inactiveStorage = rememberMe ? sessionStorage : localStorage;

  inactiveStorage.removeItem(ACCESS_TOKEN_KEY);
  inactiveStorage.removeItem(REFRESH_TOKEN_KEY);
  activeStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  activeStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);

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
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_ROLE_KEY);
  sessionStorage.removeItem(USER_ROLE_KEY);
}
