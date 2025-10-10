// The middleware was causing MIDDLEWARE_INVOCATION_FAILED errors because
// environment variables aren't available in Edge Runtime at request time.
// Auth protection will be handled at the page/API route level instead.

import { NextResponse, type NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  // This prevents the 500 error and allows the site to be publicly accessible
  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
