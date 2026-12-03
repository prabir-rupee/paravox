/*
 * T1.11 throwaway spike. This is not a product upload implementation.
 * It verifies private Blob upload, authenticated delivery, HTTP ranges, and
 * cleanup without logging the token, pathname, URL, or file contents.
 */
import nextEnv from "@next/env";
import { del, head, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const token = process.env.BLOB_READ_WRITE_TOKEN;

if (!token) {
  throw new Error("BLOB_READ_WRITE_TOKEN is required for the Blob spike");
}

const payload = Buffer.from(
  "PARAVOX private video range spike payload 0123456789abcdefghijklmnopqrstuvwxyz",
  "utf8",
);
const rangeStart = 10;
const rangeEnd = 19;
const pathname = `spikes/t1-11-${Date.now()}-${randomUUID()}.mp4`;
let blobUrl;

try {
  const blob = await put(pathname, payload, {
    access: "private",
    addRandomSuffix: false,
    contentType: "video/mp4",
    token,
  });
  blobUrl = blob.url;

  const metadata = await head(blobUrl, { token });
  if (metadata.size !== payload.byteLength || metadata.contentType !== "video/mp4") {
    throw new Error("Blob metadata did not match the uploaded payload");
  }

  const unauthenticatedResponse = await fetch(blobUrl);
  if (unauthenticatedResponse.ok) {
    throw new Error("Private Blob was readable without authentication");
  }

  const rangeResponse = await fetch(blobUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Range: `bytes=${rangeStart}-${rangeEnd}`,
    },
  });
  const rangePayload = Buffer.from(await rangeResponse.arrayBuffer());
  const expectedRange = payload.subarray(rangeStart, rangeEnd + 1);

  if (rangeResponse.status !== 206) {
    throw new Error(`Expected HTTP 206 for a byte range, received ${rangeResponse.status}`);
  }
  if (!rangePayload.equals(expectedRange)) {
    throw new Error("The returned byte range did not match the uploaded payload");
  }

  console.log(
    JSON.stringify({
      authenticatedRangeStatus: rangeResponse.status,
      metadataSize: metadata.size,
      privateUnauthenticatedStatus: unauthenticatedResponse.status,
      rangeBytes: rangePayload.byteLength,
      uploaded: true,
    }),
  );
} finally {
  if (blobUrl) {
    await del(blobUrl, { token });
  }
}
