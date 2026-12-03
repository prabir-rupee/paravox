const protectedRoots = [
  "/dashboard",
  "/folders",
  "/notes",
  "/pictures",
  "/videos",
  "/passwords",
  "/documents",
  "/storage",
  "/intelligence",
  "/settings",
  "/welcome",
];

export function isProtectedPath(pathname: string): boolean {
  if (protectedRoots.some((root) => pathname === root || pathname.startsWith(`${root}/`))) {
    return true;
  }
  return pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/");
}

export function hasPlausibleSessionToken(token: string | undefined): boolean {
  return token !== undefined && /^[A-Za-z0-9_-]{43}$/.test(token);
}
