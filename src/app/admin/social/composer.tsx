"use client";

import { useActionState } from "react";
import { schedulePost, type ComposeState } from "./actions";
import { CAPTION_LIMIT, label, type Network } from "@/lib/social/types";

const NETWORKS: Network[] = ["facebook", "instagram", "threads", "linkedin", "x"];

const initial: ComposeState = { status: "idle", message: "" };

export default function Composer() {
  const [state, action, pending] = useActionState(schedulePost, initial);
  const error = (key: string) => state.errors?.[key];

  return (
    <form action={action} className="mt-8 rounded-2xl border border-hairline p-6">
      <p className="eyebrow">Compose</p>
      <h2 className="mt-3 font-display text-[19px] tracking-[-0.01em]">
        One caption, every network you pick.
      </h2>

      <label htmlFor="caption" className="mt-6 block text-[12px] uppercase tracking-[0.18em] text-ink-dim">
        Caption
      </label>
      <textarea
        id="caption"
        name="caption"
        rows={5}
        placeholder="What are you publishing?"
        aria-invalid={Boolean(error("caption"))}
        aria-describedby={error("caption") ? "caption-error" : undefined}
        className="mt-2 w-full rounded-xl border border-hairline bg-transparent px-4 py-3 text-[14px] leading-relaxed outline-none focus-visible:border-ink/40"
      />
      {error("caption") ? (
        <p id="caption-error" className="mt-2 text-[12px] text-[#ff8a8a]">
          {error("caption")}
        </p>
      ) : (
        <p className="mt-2 text-[11px] text-ink-dim">
          Threads {CAPTION_LIMIT.threads} · X {CAPTION_LIMIT.x} · Instagram{" "}
          {CAPTION_LIMIT.instagram}
        </p>
      )}

      <fieldset className="mt-6">
        <legend className="text-[12px] uppercase tracking-[0.18em] text-ink-dim">
          Publish to
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {NETWORKS.map((network) => (
            <label
              key={network}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-hairline px-4 py-2 text-[13px] has-checked:border-violet"
            >
              <input type="checkbox" name={`target:${network}`} className="accent-[var(--color-violet)]" />
              {label[network]}
            </label>
          ))}
        </div>
        {error("targets") ? (
          <p className="mt-2 text-[12px] text-[#ff8a8a]">{error("targets")}</p>
        ) : null}
      </fieldset>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="scheduledAt" className="block text-[12px] uppercase tracking-[0.18em] text-ink-dim">
            When
          </label>
          <input
            id="scheduledAt"
            name="scheduledAt"
            type="datetime-local"
            aria-invalid={Boolean(error("scheduledAt"))}
            className="mt-2 w-full rounded-xl border border-hairline bg-transparent px-4 py-3 text-[14px] outline-none focus-visible:border-ink/40"
          />
          {error("scheduledAt") ? (
            <p className="mt-2 text-[12px] text-[#ff8a8a]">{error("scheduledAt")}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="mediaUrl" className="block text-[12px] uppercase tracking-[0.18em] text-ink-dim">
            Media URL <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="mediaUrl"
            name="mediaUrl"
            type="url"
            placeholder="https://…"
            aria-invalid={Boolean(error("mediaUrl"))}
            className="mt-2 w-full rounded-xl border border-hairline bg-transparent px-4 py-3 text-[14px] outline-none focus-visible:border-ink/40"
          />
          {error("mediaUrl") ? (
            <p className="mt-2 text-[12px] text-[#ff8a8a]">{error("mediaUrl")}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Queueing…" : "Queue post"}
        </button>
        <p
          role="status"
          className={`text-[13px] ${state.status === "error" ? "text-[#ff8a8a]" : "text-ink-dim"}`}
        >
          {state.message}
        </p>
      </div>
    </form>
  );
}
