import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { exchangeCode, listPages } from "@/lib/social/meta-oauth";
import { upsertChannel } from "@/lib/social/store";

/**
 * Step two: check the state, trade the code for a long-lived token, read the
 * Pages, and keep one channel per Page plus one per linked Instagram account.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const denied = url.searchParams.get("error_description");
  const jar = await cookies();
  const expected = jar.get("meta_oauth_state")?.value;

  const back = (query: string) =>
    NextResponse.redirect(new URL(`/admin/social?${query}`, url.origin));

  if (denied) return back(`error=${encodeURIComponent(denied)}`);
  if (!code || !state || !expected || state !== expected) {
    return back("error=state");
  }

  try {
    const { token, expiresIn } = await exchangeCode(code);
    const pages = await listPages(token);
    const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
    const connectedAt = new Date().toISOString();

    for (const page of pages) {
      await upsertChannel({
        network: "facebook",
        accountId: page.id,
        pageId: page.id,
        name: page.name,
        accessToken: page.accessToken,
        connectedAt,
        expiresAt,
      });

      if (page.instagram) {
        await upsertChannel({
          network: "instagram",
          accountId: page.instagram.id,
          pageId: page.id,
          name: `@${page.instagram.username ?? page.name}`,
          accessToken: page.accessToken,
          connectedAt,
          expiresAt,
        });
      }
    }

    const response = back(`connected=${pages.length}`);
    response.cookies.delete("meta_oauth_state");
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown";
    return back(`error=${encodeURIComponent(message)}`);
  }
}
