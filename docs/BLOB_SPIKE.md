# T1.11 Vercel Blob spike

**Date:** 2026-12-03
**Store:** private Vercel Blob store
**Status:** Passed

The throwaway harness at `scripts/blob-spike.mjs` verifies the private Blob
behaviour required by PARAVOX without logging the token, pathname, URL, or
payload. Run it locally with `BLOB_READ_WRITE_TOKEN` configured in `.env.local`:

```text
npm run spike:blob
```

The successful run uploaded a synthetic `video/mp4` payload, confirmed matching
metadata, received HTTP `403` without authentication, and received HTTP `206`
for an authenticated byte range. The returned 10 bytes matched the uploaded
payload. The harness deletes the synthetic object in a `finally` block.

## Design conclusion

Private media should be delivered through an authenticated Next.js route. The
route must perform its session check next to the Blob read, forward range
requests, return `206` responses for partial content, and set private caching
headers. The private Blob URL must never be sent directly to an unauthenticated
browser.

The store ID is useful for identifying the configured store but is not required
by the SDK when the read/write token is present. The real token belongs only in
`.env.local`, Vercel environment settings, or another secret manager—not in
`.env.example` or source control.
