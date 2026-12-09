import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  hasVerifiedPlatformAdminMfa,
  isExplicitPlatformAdminResult,
  readAalClaimFromJwt,
} from "@/lib/security/platform-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function json(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, no-cache, max-age=0",
      Pragma: "no-cache",
      Vary: "Authorization",
    },
  });
}

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";
  if (!token) return json({ error: "authentication_required" }, 401);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !publishableKey) return json({ error: "security_service_unavailable" }, 503);

  try {
    const supabase = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return json({ error: "authentication_required" }, 401);

    if (!hasVerifiedPlatformAdminMfa(readAalClaimFromJwt(token))) {
      return json({ error: "mfa_verification_required" }, 403);
    }

    const { data: allowed, error: accessError } = await supabase.rpc("is_platform_super_admin");
    if (accessError) return json({ error: "security_service_unavailable" }, 503);
    if (!isExplicitPlatformAdminResult(allowed)) return json({ error: "platform_admin_only" }, 403);

    const { data, error } = await supabase.rpc("get_platform_admin_overview");
    if (error || !data || typeof data !== "object" || Array.isArray(data)) {
      return json({ error: "overview_unavailable" }, 503);
    }

    return json({ overview: data }, 200);
  } catch {
    return json({ error: "security_service_unavailable" }, 503);
  }
}
