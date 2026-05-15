import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only intercept widget API routes
  if (!pathname.startsWith("/api/widget")) {
    return NextResponse.next();
  }

  // Collect domain and schoolId info from request to pass as headers
  // The actual domain validation happens in the API routes (Node.js runtime)
  const domain = request.nextUrl.searchParams.get("domain")
    || (() => {
      const origin = request.headers.get("origin") || request.headers.get("referer");
      if (origin) {
        try {
          return new URL(origin).hostname.split(":")[0];
        } catch {
          return null;
        }
      }
      return null;
    })();

  const schoolId = request.nextUrl.searchParams.get("schoolId");

  const response = NextResponse.next();
  if (domain) response.headers.set("x-request-domain", domain);
  if (schoolId) response.headers.set("x-request-school-id", schoolId);

  return response;
}

export const config = {
  matcher: ["/api/widget/:path*"],
};
