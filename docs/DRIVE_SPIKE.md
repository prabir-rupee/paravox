# Google Drive resumable upload spike

T1.13 exercises the browser-compatible Drive HTTP sequence with a throwaway
server-side script: refresh an access token, create a resumable session, upload
a synthetic payload in 256 KiB chunks, verify metadata, and delete the file.

The live spike succeeded with the owner-provided OAuth credentials. A payload
of 524,305 bytes uploaded in three chunks, metadata matched, and the temporary
Drive file was deleted.

The script never logs tokens, session URLs, file IDs, file names, or contents.
In the product, the server should create the session after checking the PARAVOX
session and return only the opaque session URL to the browser. OAuth secrets,
refresh tokens, and access tokens remain server-only. Treat the session URL as
a short-lived bearer capability and do not log or persist it.
