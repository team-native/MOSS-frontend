const AUTH_KEY = "moss-authenticated";

export function isAuthenticated() {
  return (
    localStorage.getItem(AUTH_KEY) === "true" ||
    sessionStorage.getItem(AUTH_KEY) === "true"
  );
}

export function startSession(rememberMe) {
  const activeStorage = rememberMe ? localStorage : sessionStorage;
  const inactiveStorage = rememberMe ? sessionStorage : localStorage;

  inactiveStorage.removeItem(AUTH_KEY);
  activeStorage.setItem(AUTH_KEY, "true");
}
