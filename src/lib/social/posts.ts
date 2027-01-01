import { Pool } from "pg";

/**
 * The queue the worker claims from. Kept beside the channel store because both
 * speak to the same database and the same connection settings.
 */
export type PostStatus = {
  state: "pending" | "sent" | "failed" | "skipped";
  attempts: number;
  nextAt?: string;
  externalId?: string;
  error?: string;
};

export type ScheduledPost = {
  id: string;
  caption: string;
  mediaUrl: string | null;
  targets: string[];
  scheduledAt: string;
  status: Record<string, PostStatus>;
};

export function postsConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

let pool: Pool | undefined;

function db(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    pool = new Pool({ connectionString, max: 3 });
  }
  return pool;
}

type Row = {
  id: string;
  caption: string;
  media_url: string | null;
  targets: string[];
  scheduled_at: Date;
  status: Record<string, PostStatus> | null;
};

export async function listPosts(limit = 20): Promise<ScheduledPost[]> {
  if (!postsConfigured()) return [];
  const { rows } = await db().query<Row>(
    `select id, caption, media_url, targets, scheduled_at, status
       from social_posts
      order by scheduled_at desc
      limit $1`,
    [limit],
  );
  return rows.map((row) => ({
    id: row.id,
    caption: row.caption,
    mediaUrl: row.media_url,
    targets: row.targets ?? [],
    scheduledAt: row.scheduled_at.toISOString(),
    status: row.status ?? {},
  }));
}

export async function createPost(input: {
  caption: string;
  mediaUrl: string | null;
  targets: string[];
  scheduledAt: string;
}): Promise<string> {
  if (!postsConfigured()) throw new Error("DATABASE_URL is not set");
  const { rows } = await db().query<{ id: string }>(
    `insert into social_posts (caption, media_url, targets, scheduled_at)
     values ($1, $2, $3, $4)
     returning id`,
    [input.caption, input.mediaUrl, input.targets, input.scheduledAt],
  );
  return rows[0].id;
}
