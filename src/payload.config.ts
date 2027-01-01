import path from "node:path";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Enquiries } from "./cms/collections/Enquiries";
import { Media } from "./cms/collections/Media";
import { Projects } from "./cms/collections/Projects";
import { Users } from "./cms/collections/Users";
import { HomePage } from "./cms/globals/HomePage";
import { SiteSettings } from "./cms/globals/SiteSettings";

const projectRoot = process.cwd();
const srcDir = path.resolve(projectRoot, "src");

/**
 * Payload runs inside this same Next app, so the public site and the admin
 * share one deployment. Nothing here changes how the frontend renders: the
 * site reads through src/lib/cms, which maps documents onto the exact types
 * the existing components already expect.
 */
export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: srcDir },
    meta: { titleSuffix: " · Stunning Infant" },
  },
  collections: [Users, Media, Projects, Enquiries],
  globals: [SiteSettings, HomePage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? "",
  typescript: { outputFile: path.resolve(srcDir, "payload-types.ts") },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI ?? "",
      // The database is local to the server and never exposed publicly.
      max: Number(process.env.DATABASE_POOL_MAX ?? 10),
    },
  }),
  sharp,
  cors: [process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
});
