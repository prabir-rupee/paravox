/* T1.13 throwaway spike; this is not a product upload implementation. */
import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
if (!clientId || !clientSecret || !refreshToken) {
  throw new Error("Google OAuth client ID, secret, and refresh token are required");
}

const totalBytes = 512 * 1024 + 17;
const chunkSize = 256 * 1024;
const payload = Buffer.alloc(totalBytes, 0x50);
const metadata = {
  name: `PARAVOX T1.13 spike ${Date.now()}.bin`,
  mimeType: "application/octet-stream",
};

const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  }),
});
if (!tokenResponse.ok) {
  throw new Error(`Google token refresh failed with status ${tokenResponse.status}`);
}
const tokenBody = await tokenResponse.json();
if (typeof tokenBody.access_token !== "string") {
  throw new Error("Google token refresh returned no access token");
}

const authHeaders = { Authorization: `Bearer ${tokenBody.access_token}` };
let fileId;
let chunksUploaded = 0;
try {
  const initiateResponse = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size",
    {
      method: "POST",
      headers: {
        ...authHeaders,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Length": String(payload.byteLength),
        "X-Upload-Content-Type": metadata.mimeType,
      },
      body: JSON.stringify(metadata),
    },
  );
  if (initiateResponse.status !== 200) {
    throw new Error(`Drive resumable session creation failed with status ${initiateResponse.status}`);
  }
  const uploadSession = initiateResponse.headers.get("location");
  if (!uploadSession) throw new Error("Drive returned no resumable upload session");

  let uploadResponse;
  for (let start = 0; start < payload.byteLength; start += chunkSize) {
    const end = Math.min(start + chunkSize, payload.byteLength) - 1;
    uploadResponse = await fetch(uploadSession, {
      method: "PUT",
      headers: {
        "Content-Length": String(end - start + 1),
        "Content-Range": `bytes ${start}-${end}/${payload.byteLength}`,
      },
      body: payload.subarray(start, end + 1),
    });
    chunksUploaded += 1;
    const finalChunk = end === payload.byteLength - 1;
    if (finalChunk && uploadResponse.status !== 200 && uploadResponse.status !== 201) {
      throw new Error(`Drive final upload failed with status ${uploadResponse.status}`);
    }
    if (!finalChunk && uploadResponse.status !== 308) {
      throw new Error(`Drive resumable chunk failed with status ${uploadResponse.status}`);
    }
  }

  const uploadedFile = await uploadResponse.json();
  fileId = uploadedFile.id;
  if (
    typeof fileId !== "string" ||
    uploadedFile.name !== metadata.name ||
    uploadedFile.mimeType !== metadata.mimeType ||
    Number(uploadedFile.size) !== payload.byteLength
  ) {
    throw new Error("Drive metadata did not match the uploaded payload");
  }
  console.log(JSON.stringify({
    chunkBytes: chunkSize,
    chunksUploaded,
    metadataSize: Number(uploadedFile.size),
    resumableUpload: true,
  }));
} finally {
  if (fileId) {
    const deleteResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
      { method: "DELETE", headers: authHeaders },
    );
    if (deleteResponse.status !== 204) {
      throw new Error(`Drive spike cleanup failed with status ${deleteResponse.status}`);
    }
  }
}
