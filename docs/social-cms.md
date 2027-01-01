# Social publishing: scope and requirements

Networks in scope: Facebook Pages, Instagram and Threads through one Meta app, LinkedIn, and X.
The code in `src/lib/social/` is the transport layer. It is inert until credentials exist.

## What each network actually requires

| Network | App | Scopes | Review | Token |
|---|---|---|---|---|
| Facebook Page | Meta app | `pages_manage_posts`, `pages_read_engagement` | App review + business verification | Page token, long lived |
| Instagram | same Meta app, IG Business/Creator linked to the Page | `instagram_content_publish`, `instagram_basic` | App review | 60 day long-lived user token |
| Threads | same Meta app | `threads_basic`, `threads_content_publish` | App review | 60 day, refreshable |
| LinkedIn | LinkedIn developer app | `w_organization_social` (page) or `w_member_social` | Standard access, page admin must grant | 60 day, refreshable |
| X | X developer account | `tweet.write`, `users.read`, `offline.access` | Tier with write access | OAuth2 refresh token |

## What the APIs will and will not do

- **Facebook** can schedule itself: `published=false` plus `scheduled_publish_time`, ten minutes to seventy five days ahead. Our worker can also just post at the time.
- **Instagram and Threads have no scheduling API.** They publish when called, so the schedule lives entirely in our database and the worker makes the call at the right minute. Two steps each: create a container, then publish the container id.
- **Instagram needs media.** There is no text-only post.
- **Music is not available through any publishing API.** "Adding sound" means muxing a track you hold rights to into the video with ffmpeg before upload. Platform music libraries are app-only.
- **LinkedIn media** needs the `registerUpload` handshake, and **X media** needs the v1.1 upload endpoint. Both adapters currently refuse media rather than posting a caption that refers to an image nobody can see. That is deliberate.
- **X** posting requires a paid tier; check the current write limits before planning volume.

## Shape of the build

1. **Content store.** Payload CMS with Postgres in production, SQLite for local work. Collections: `Users` (roles: admin, editor, social manager), `Media` (with renditions), `Channels` (tokens, encrypted), `SocialPosts` (caption, per-network overrides, media, `scheduledAt`, per-network status), `Runs` (attempts, responses).
2. **Composer.** One caption, per-network overrides, per-network preview showing exactly where the caption truncates (280 on X, 500 on Threads, 2200 on Instagram).
3. **Worker.** A cron route claiming due posts with a lease, publishing each network independently, recording each result, retrying 429 and 5xx on the backoff in `schedule.ts` and never retrying a refused payload.
4. **Audio.** A licensed track library plus ffmpeg muxing on a host with binaries. Serverless functions cannot run ffmpeg reliably, so this needs a small worker host.
5. **Later.** Insights per network, a shared calendar, drafts and approvals.

## What I need from you

1. A Meta app, with business verification started (this is the long pole).
2. A LinkedIn developer app, plus admin rights on the company page.
3. An X developer account on a tier that allows posting.
4. A domain for the admin, and a decision on where the worker and Postgres live.

## Order I would build it

Transport is done. Next is the content store with roles, then the composer and previews, then the worker against Facebook and LinkedIn (least friction), then Instagram and Threads once Meta review clears, then X, then audio muxing.
