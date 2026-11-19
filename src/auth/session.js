const ACCESS_TOKEN_KEY = "moss-access-token";
const REFRESH_TOKEN_KEY = "moss-refresh-token";

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

export function getAccessToken() {
  return (
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
    sessionStorage.getItem(ACCESS_TOKEN_KEY)
  );
}

export function startSession(rememberMe, { accessToken, refreshToken }) {
  if (!accessToken || !refreshToken) {
    throw new Error("로그인 응답에 인증 토큰이 없습니다.");
  }

  const activeStorage = rememberMe ? localStorage : sessionStorage;
  const inactiveStorage = rememberMe ? sessionStorage : localStorage;

  inactiveStorage.removeItem(ACCESS_TOKEN_KEY);
  inactiveStorage.removeItem(REFRESH_TOKEN_KEY);
  activeStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  activeStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function endSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}
