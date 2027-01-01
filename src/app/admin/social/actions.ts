"use server";

import { createPost } from "@/lib/social/posts";
import { CAPTION_LIMIT, label, type Network } from "@/lib/social/types";

export type ComposeState = {
  status: "idle" | "ok" | "error";
  message: string;
  errors?: Record<string, string>;
};

const NETWORKS: Network[] = ["facebook", "instagram", "threads", "linkedin", "x"];

/**
 * One caption, one schedule time, any number of networks. The caption has to
 * fit the tightest network chosen, because the adapters truncate silently and
 * a silent truncation is worse than a refusal.
 */
export async function schedulePost(
  _prev: ComposeState,
  formData: FormData,
): Promise<ComposeState> {
  const caption = String(formData.get("caption") ?? "").trim();
  const mediaUrl = String(formData.get("mediaUrl") ?? "").trim();
  const when = String(formData.get("scheduledAt") ?? "").trim();
  const targets = NETWORKS.filter((network) => formData.get(`target:${network}`) === "on");

  const errors: Record<string, string> = {};

  if (!caption) errors.caption = "Write something to post.";
  if (!targets.length) errors.targets = "Choose at least one network.";

  const tightest = targets.reduce<Network | null>(
    (acc, network) =>
      acc === null || CAPTION_LIMIT[network] < CAPTION_LIMIT[acc] ? network : acc,
    null,
  );
  if (tightest && caption.length > CAPTION_LIMIT[tightest]) {
    errors.caption = `${caption.length} characters is too long for ${label[tightest]} (${CAPTION_LIMIT[tightest]}).`;
  }

  const at = when ? new Date(when) : null;
  if (!at || Number.isNaN(at.getTime())) {
    errors.scheduledAt = "Choose when it should go out.";
  } else if (at.getTime() < Date.now() - 60_000) {
    errors.scheduledAt = "That time has already passed.";
  }

  if (mediaUrl && !/^https?:\/\//i.test(mediaUrl)) {
    errors.mediaUrl = "Use a full https:// URL.";
  }

  if (Object.keys(errors).length) {
    return { status: "error", message: "Check the highlighted fields.", errors };
  }

  try {
    await createPost({
      caption,
      mediaUrl: mediaUrl || null,
      targets,
      scheduledAt: (at as Date).toISOString(),
    });
    return {
      status: "ok",
      message: `Queued for ${targets.map((network) => label[network]).join(", ")}.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    return { status: "error", message: `Could not queue that: ${message}` };
  }
}
