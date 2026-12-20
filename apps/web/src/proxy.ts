import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only refresh Supabase sessions for protected pages. Public pages such as
  // the landing page and login screen should not wait on an auth network call.
  matcher: ["/dashboard/:path*"],
};
