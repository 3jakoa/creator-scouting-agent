import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  if (process.env.DEMO === "1") return NextResponse.next();
  const open = req.nextUrl.pathname.startsWith("/login") || req.nextUrl.pathname.startsWith("/api/auth");
  if (!req.auth && !open) return NextResponse.redirect(new URL("/login", req.nextUrl));
  return NextResponse.next();
});

export const config = { matcher: ["/((?!_next/static|_next/image|icon.svg|favicon.ico).*)"] };
