import { NextResponse, type NextRequest } from 'next/server';

/**
 * Site URLs end with "/" like on the live WordPress site (301 otherwise).
 * The CMS (/admin) and its API (/api) keep Payload's own URLs without the slash.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.endsWith('/')) {
    const url = new URL(request.url);
    return NextResponse.redirect(`${url.origin}${pathname}/${url.search}`, 301);
  }
  return NextResponse.next();
}

export const config = {
  // everything except the CMS, APIs, Next.js internals and files (paths with a dot)
  matcher: ['/((?!admin|api|_next|.*\\..*).*)'],
};
