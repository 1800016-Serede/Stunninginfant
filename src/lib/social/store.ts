import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Channel, Network } from "./types";

/**
 * Channel tokens on disk for now. The shape is what matters: swap the three
 * functions for Postgres rows and nothing above this file changes. Tokens are
 * secrets, so `.data/` is gitignored and never leaves the server.
 */

export type StoredChannel = Channel & {
  name: string;
  connectedAt: string;
  expiresAt?: string;
};

const FILE = path.join(process.cwd(), ".data", "social-channels.json");

export async function listChannels(): Promise<StoredChannel[]> {
  try {
    const raw = await readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredChannel[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function save(channels: StoredChannel[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(channels, null, 2), { mode: 0o600 });
}

export async function upsertChannel(channel: StoredChannel) {
  const channels = await listChannels();
  const next = channels.filter(
    (c) => !(c.network === channel.network && c.accountId === channel.accountId),
  );
  next.push(channel);
  await save(next);
}

export async function removeChannel(network: Network, accountId: string) {
  const channels = await listChannels();
  await save(
    channels.filter((c) => !(c.network === network && c.accountId === accountId)),
  );
}
