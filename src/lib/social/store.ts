import { decryptToken, encryptToken } from "./crypto";
import { Pool } from "pg";
import type { Channel, Network } from "./types";

/**
 * Channel tokens in Postgres. The three functions the routes call keep their
 * names from the JSON version, so nothing above this file had to change.
 *
 * Tokens are stored in clear text. Encrypting them is a column change and a
 * small wrapper once the rest of this is settled.
 */

export type StoredChannel = Channel & {
  name: string;
  connectedAt: string;
  expiresAt: string | null;
};

let pool: Pool | undefined;

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function db(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    pool = new Pool({ connectionString, max: 3 });
  }
  return pool;
}

type Row = {
  network: string;
  account_id: string;
  page_id: string | null;
  name: string;
  access_token: string;
  connected_at: Date;
  expires_at: Date | null;
};

const toChannel = (row: Row): StoredChannel => ({
  network: row.network as Network,
  accountId: row.account_id,
  pageId: row.page_id,
  name: row.name,
  accessToken: decryptToken(row.access_token),
  connectedAt: row.connected_at.toISOString(),
  expiresAt: row.expires_at ? row.expires_at.toISOString() : null,
});

export async function listChannels(): Promise<StoredChannel[]> {
  if (!dbConfigured()) return [];
  const { rows } = await db().query<Row>(
    "select * from social_channels order by network, name",
  );
  return rows.map(toChannel);
}

export async function getChannel(network: Network): Promise<StoredChannel | null> {
  if (!dbConfigured()) return null;
  const { rows } = await db().query<Row>(
    `select * from social_channels
      where network = $1
      order by connected_at desc
      limit 1`,
    [network],
  );
  return rows[0] ? toChannel(rows[0]) : null;
}

export async function upsertChannel(channel: StoredChannel): Promise<void> {
  await db().query(
    `insert into social_channels
       (network, account_id, page_id, name, access_token, connected_at, expires_at)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (network, account_id) do update set
       page_id = excluded.page_id,
       name = excluded.name,
       access_token = excluded.access_token,
       connected_at = excluded.connected_at,
       expires_at = excluded.expires_at`,
    [
      channel.network,
      channel.accountId,
      channel.pageId ?? null,
      channel.name,
      encryptToken(channel.accessToken),
      channel.connectedAt,
      channel.expiresAt ?? null,
    ],
  );
}

export async function removeChannel(network: Network, accountId: string): Promise<void> {
  await db().query(
    "delete from social_channels where network = $1 and account_id = $2",
    [network, accountId],
  );
}

/** Same thing under the name the newer code uses. */
export const deleteChannel = removeChannel;
