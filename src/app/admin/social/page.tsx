import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { listChannels } from "@/lib/social/store";
import { label, type Network } from "@/lib/social/types";

export const metadata = {
  title: "Social",
  robots: { index: false, follow: false },
};

const NETWORKS: Network[] = ["facebook", "instagram", "threads", "linkedin", "x"];

/** Tokens change per request, so the list renders at request time only. */
async function Channels({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  await connection();
  const [channels, params] = await Promise.all([listChannels(), searchParams]);

  return (
    <>
      {params.connected ? (
        <p className="mt-5 rounded-xl border border-hairline px-4 py-3 text-[14px]">
          Connected {params.connected}{" "}
          {params.connected === "1" ? "Page" : "Pages"}.
        </p>
      ) : null}
      {params.error ? (
        <p className="mt-5 rounded-xl border border-hairline px-4 py-3 text-[14px]">
          Could not finish that connection: {params.error}
        </p>
      ) : null}

      <ul className="mt-10 grid gap-3">
        {NETWORKS.map((network) => {
          const connected = channels.filter((c) => c.network === network);
          return (
            <li
              key={network}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-hairline px-5 py-4"
            >
              <div>
                <p className="font-display text-[17px]">{label[network]}</p>
                <p className="mt-1 text-[13px] text-ink-dim">
                  {connected.length
                    ? connected.map((c) => c.name).join(" · ")
                    : "Not connected"}
                </p>
              </div>
              {network === "facebook" || network === "instagram" ? (
                <a href="/api/social/meta/start" className="btn btn-ghost">
                  {connected.length ? "Reconnect" : "Connect"}
                </a>
              ) : network === "threads" ? (
                <a href="/api/social/threads/start" className="btn btn-ghost">
                  {connected.length ? "Reconnect" : "Connect"}
                </a>
              ) : (
                <span className="text-[12px] uppercase tracking-[0.16em] text-ink-dim">
                  Needs its app
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function SocialPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  return (
    <main className="shell min-h-[100svh] py-16">
      <p className="eyebrow">Studio · Social</p>
      <h1 className="mt-5 text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.05] tracking-[-0.02em]">
        Connect the accounts you publish to.
      </h1>

      <Suspense fallback={<p className="mt-10 text-[13px] text-ink-dim">Reading accounts…</p>}>
        <Channels searchParams={searchParams} />
      </Suspense>

      <p className="mt-10 max-w-xl text-[13px] leading-relaxed text-ink-dim">
        Threads has its own authorisation now, so it connects separately and
        keeps a 60 day token that the worker refreshes. LinkedIn and X each need
        their own developer app before they can be authorised.{" "}
        <Link href="/" className="underline">
          Back to the site
        </Link>
      </p>
    </main>
  );
}
