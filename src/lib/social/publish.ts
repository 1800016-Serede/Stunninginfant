import { facebookRequest, instagramContainerRequest, instagramPublishRequest, threadsContainerRequest, threadsPublishRequest } from "./adapters/meta";
import { linkedinRequest } from "./adapters/linkedin";
import { xRequest } from "./adapters/x";
import type { Channel, Post, PublishResult, RequestSpec } from "./types";

const TIMEOUT_MS = 20_000;

async function call(spec: RequestSpec): Promise<{ ok: boolean; status: number; json: unknown }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(spec.url, {
      method: spec.method,
      headers: spec.headers,
      body: JSON.stringify(spec.body),
      signal: controller.signal,
    });
    const json = await response.json().catch(() => ({}));
    return { ok: response.ok, status: response.status, json };
  } finally {
    clearTimeout(timer);
  }
}

function failure(status: number, json: unknown): PublishResult {
  const message =
    (json as { error?: { message?: string }; message?: string; detail?: string })?.error?.message ??
    (json as { message?: string })?.message ??
    (json as { detail?: string })?.detail ??
    `HTTP ${status}`;
  // 401/403 are configuration, not weather. 429 and 5xx are worth retrying.
  const retryable = status === 429 || status >= 500 || status === 0;
  return { ok: false, error: message, retryable, status };
}

export async function publishTo(channel: Channel, post: Post): Promise<PublishResult> {
  try {
    switch (channel.network) {
      case "facebook": {
        const result = await call(facebookRequest(channel, post));
        if (!result.ok) return failure(result.status, result.json);
        const id = (result.json as { id?: string }).id ?? "";
        return { ok: true, remoteId: id, url: id ? `https://facebook.com/${id}` : undefined };
      }

      case "instagram": {
        const container = await call(instagramContainerRequest(channel, post));
        if (!container.ok) return failure(container.status, container.json);
        const creationId = (container.json as { id?: string }).id;
        if (!creationId) return { ok: false, error: "Instagram returned no container id", retryable: true };
        const published = await call(instagramPublishRequest(channel, creationId));
        if (!published.ok) return failure(published.status, published.json);
        const id = (published.json as { id?: string }).id ?? "";
        return { ok: true, remoteId: id };
      }

      case "threads": {
        const container = await call(threadsContainerRequest(channel, post));
        if (!container.ok) return failure(container.status, container.json);
        const creationId = (container.json as { id?: string }).id;
        if (!creationId) return { ok: false, error: "Threads returned no container id", retryable: true };
        const published = await call(threadsPublishRequest(channel, creationId));
        if (!published.ok) return failure(published.status, published.json);
        const id = (published.json as { id?: string }).id ?? "";
        return { ok: true, remoteId: id };
      }

      case "linkedin": {
        const result = await call(linkedinRequest(channel, post));
        if (!result.ok) return failure(result.status, result.json);
        // LinkedIn answers with the post urn in a header we do not read here.
        return { ok: true, remoteId: "urn:li:share:published" };
      }

      case "x": {
        const result = await call(xRequest(channel, post));
        if (!result.ok) return failure(result.status, result.json);
        const id = (result.json as { data?: { id?: string } }).data?.id ?? "";
        return { ok: true, remoteId: id, url: id ? `https://x.com/i/web/status/${id}` : undefined };
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    // A refused adapter (media on LinkedIn or X) will refuse again next time.
    return { ok: false, error: message, retryable: !/needs the/.test(message) };
  }
}
