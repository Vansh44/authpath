import type { OAuthGuideData } from "@/types/guide";

type PortalReachability = OAuthGuideData["portalReachability"];

const LOGIN_PATH = /(^|[/._-])(log-?in|sign-?in|sso|auth)([/._-]|$)/i;

/** True when the request was redirected to a sign-in page, e.g. accounts.example.com/login. */
function landedOnLogin(res: Response) {
  if (!res.redirected) return false;
  const { hostname, pathname } = new URL(res.url);
  return LOGIN_PATH.test(hostname) || LOGIN_PATH.test(pathname);
}

/**
 * Requests the portal URL once. `verified` is true only when the response shows the page exists:
 * a 2xx, or a sign-in prompt. Errors such as 404 or 500, and blocked requests, are not verified.
 */
export async function inspectPortalUrl(
  url: string
): Promise<{ verified: boolean; reachability: PortalReachability }> {
  const checkedAt = new Date().toISOString();

  let res: Response;
  try {
    res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OAuthLaunchpadBot/1.0)" },
    });
  } catch {
    return {
      verified: false,
      reachability: {
        url,
        httpStatus: null,
        requiresLogin: false,
        checkedAt,
        note: "The live check got no response. Open the URL yourself to confirm it.",
      },
    };
  }
  void res.body?.cancel().catch(() => {});

  const requiresLogin = res.status === 401 || (res.ok && landedOnLogin(res));
  const verified = res.ok || requiresLogin;

  let note: string;
  if (requiresLogin) {
    note = `The page exists but asks you to sign in (HTTP ${res.status}).`;
  } else if (res.ok) {
    note = `The page loaded (HTTP ${res.status}).`;
  } else if (res.status === 403 || res.status === 429) {
    note = `The site refused the automated check (HTTP ${res.status}). Open the URL yourself to confirm it.`;
  } else {
    note = `The URL returned an error (HTTP ${res.status}) and may be wrong or out of date.`;
  }

  return {
    verified,
    reachability: { url, httpStatus: res.status, requiresLogin, checkedAt, note },
  };
}
