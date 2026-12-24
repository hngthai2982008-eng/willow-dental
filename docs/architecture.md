# How a visit is booked

Willow is a fictional, loopback-only demonstration. The browser displays clinic times supplied by the server. All records and messages are local.

```mermaid
flowchart LR
    A[Services] -->|service ID| B[Booking form]
    B -->|service and dentist| C[Calendar in America/Chicago]
    C -->|candidate starts| D[(PostgreSQL)]
    D -->|open times only| B
    B -->|selected instant| E[Visit transaction]
    E -->|visit and email preview| D
    E -->|private link| F[Confirmation]
    F -->|cancel or rebook| E
    G[Staff] --> H[Better Auth]
    H -->|session| I[Schedule service]
    F -->|active guest link| J[Move options]
    I -->|authorized visit| J
    J -->|exclude only the original| D
    I -->|scoped queries| D
    D -->|RLS-filtered rows| I
```

## Calendar and concurrency

The service catalog in `src/app/data.ts` holds durations in minutes. The server starts tomorrow in America/Chicago and examines 14 calendar days. It skips weekends and creates half-hour starts from 08:00 through the last start that finishes by 17:00. Closures may cover the clinic or one dentist. The seeded examples are March 10, 2027 and the final hour of March 12 for Dr. Reed. The open-times function filters occupied intervals without returning another guest's details.

For a new booking the form locks the service, dentist and guest while it checks openings. Public availability counts all active visits. To move a booking, the browser posts a private link token or sends the visit ID with a staff session to `/api/move-slots`. The service looks up the active visit in that transaction. PostgreSQL verifies the link digest or staff scope again and excludes only that original row from overlap checks. The service and dentist come from the visit. The picker omits the unchanged start and labels the booked and proposed times separately.

A start must match a server-generated candidate exactly. The server derives the end. PostgreSQL stores half-open `tstzrange` intervals with timestamp-with-time-zone bounds. The end of one visit may equal the start of another. The partial GiST exclusion constraint on active visits, with `btree_gist` for dentist equality, rejects any positive intersection for one dentist. A stale write yields SQLSTATE `23P01` and HTTP 409. A deadlock rolls the entire transaction back and gets one retry. The booking form uses a Server Action to surface the same service error as form state. The UI refreshes openings and identifies the nearest available alternative.

The booking and its preview commit together. A visitor link carries 32 random bytes. Only its SHA-256 digest is stored in PostgreSQL. Treat the URL as a bearer credential. Avoid sharing browser history or screenshots of the address bar. The page sends no referrer and the local preview omits the link. A visitor move locks the original row, retires its link and creates a replacement in one transaction. Failure restores the original. Staff can move a visit in place and preserve the guest's current link. Cancellation retires the link and frees the time. A cancellation preview is retained in the local outbox and is inaccessible via the expired link.

## Access

| Actor | Read | Change |
| --- | --- | --- |
| Public | Catalog and open starts | Create with a sample identity |
| Guest with active link | Linked visit and preview | Cancel or move that visit |
| Dentist | Own day and previews | Cancel or move own visits |
| Front desk | Both dentists, optionally filtered | Cancel or move any active visit |

The setup process alone uses the cluster administrator. Better Auth uses a separate `willow_auth` pool for credential lookup and PostgreSQL sessions. Only sign-in and sign-out endpoints are exposed. Schedule requests use a server-verified session. The service checks the requested dentist and scopes its queries. Within each transaction the non-owner, non-superuser `willow_app` role sets a session token or link digest with transaction-local scope. The database derives the staff scope from an unexpired session using a restricted function with a fixed search path. The booking role cannot read the session table or set its identity by supplying a dentist name.

Row security is forced on visits and previews. During visitor cancellation, the updated row remains visible to the retiring transaction by its transaction ID so PostgreSQL can validate the write. Once it commits, that link no longer grants access. The app role cannot bypass RLS. Setup records normalized SQL checksums and rejects modified applied migrations.

## Boundaries

The demo assumes a trusted local operator with access to generated files. It has two fictional dentists and distinct generated staff passwords. Sign-in attempts are not rate limited. Keep the demo on loopback. No registration, real mail delivery, recovery, payments or medical history are implemented. A clinic deployment would need staff account lifecycle controls, operational monitoring, retention rules and a full privacy and security review.
