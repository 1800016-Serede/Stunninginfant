import { truncate, type Channel, type Post, type RequestSpec } from "../types";

/**
 * LinkedIn's Posts API wants an author urn and a little-endian commentary.
 * Images need the registerUpload handshake first, so this adapter posts text
 * and links today and refuses media rather than half-publishing it.
 */
export function linkedinRequest(channel: Channel, post: Post): RequestSpec {
  if (post.media) {
    throw new Error("LinkedIn media needs the registerUpload handshake; text and links only for now.");
  }

  const author = channel.accountId.startsWith("urn:")
    ? channel.accountId
    : `urn:li:organization:${channel.accountId}`;

  return {
    url: "https://api.linkedin.com/rest/posts",
    method: "POST",
    headers: {
      authorization: `Bearer ${channel.accessToken}`,
      "content-type": "application/json",
      "linkedin-version": "202506",
      "x-restli-protocol-version": "2.0.0",
    },
    body: {
      author,
      commentary: truncate("linkedin", post.caption),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    },
  };
}
