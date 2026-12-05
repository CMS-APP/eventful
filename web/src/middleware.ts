import { type NextRequest, NextResponse } from "next/server";

import {
  DEFAULT_LANGUAGE,
  LANGUAGE_COOKIE,
  LANGUAGE_HEADER,
  LANGUAGE_QUERY_PARAM,
  languageFromAcceptLanguage,
  toLanguage
} from "@/lib/i18n/config";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest) {
  const requested = toLanguage(
    request.nextUrl.searchParams.get(LANGUAGE_QUERY_PARAM)
  );
  const language =
    requested ??
    toLanguage(request.cookies.get(LANGUAGE_COOKIE)?.value) ??
    languageFromAcceptLanguage(request.headers.get("accept-language")) ??
    DEFAULT_LANGUAGE;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LANGUAGE_HEADER, language);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (requested) {
    response.cookies.set(LANGUAGE_COOKIE, requested, {
      path: "/",
      maxAge: ONE_YEAR_SECONDS,
      sameSite: "lax"
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"]
};
