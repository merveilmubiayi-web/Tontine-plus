import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  hasVerifiedPlatformAdminMfa,
  isExplicitPlatformAdminResult,
  readAalClaimFromJwt,
} from "@/lib/security/platform-admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function response(body: { authorized: boolean; reason?: string }, status: number) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, no-cache, max-age=0",
      Pragma: "no-cache",
      Vary: "Authorization",
    },
  });
}

/**
 * Access-check endpoint only. It deliberately uses the public/anon key together
 * with the caller's bearer token, so PostgreSQL evaluates the caller's RLS/JWT.
 * No service_role or other privileged key is used here.
 */
export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : "";

  if (!token) {
    return response({ authorized: false, reason: "authentication_required" }, 401);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    return response({ authorized: false, reason: "security_service_unavailable" }, 503);
  }

  try {
    const supabase = createClient(url, publishableKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) {
      return response({ authorized: false, reason: "authentication_required" }, 401);
    }

    // Supabase Auth has just validated this JWT with getUser(token).
    // Read the signed AAL claim only after that server-side verification.
    const currentLevel = readAalClaimFromJwt(token);

    if (!hasVerifiedPlatformAdminMfa(currentLevel)) {
      return response({ authorized: false, reason: "mfa_verification_required" }, 403);
    }

    const { data: allowed, error: authorizationError } = await supabase.rpc(
      "is_platform_super_admin"
    );

    if (authorizationError) {
      return response({ authorized: false, reason: "security_service_unavailable" }, 503);
    }

    if (!isExplicitPlatformAdminResult(allowed)) {
      return response({ authorized: false, reason: "platform_admin_only" }, 403);
    }

    return response({ authorized: true }, 200);
  } catch {
    return response({ authorized: false, reason: "security_service_unavailable" }, 503);
  }
}
