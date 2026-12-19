# Online multiplayer design

Status: designed, not built. Version 1.0.0 ships local pass-and-play only; this document and `src/online/protocol.ts` are the contract for the online version.

## Principles

1. **Server-authoritative.** The server holds the only full `GameState` and runs the same pure functions from `src/engine` that the app runs locally (`createGame`, `castVote`, `resolveVotes`, …). Clients send intents, never state.
2. **Per-player views.** After every change the server sends each seat `viewFor(state, seat)`. A player's device never receives another player's word or role until the game is over (and only if "reveal roles at end" is on). This is unit-tested in `src/engine/__tests__/engine.test.ts`.
3. **Secure randomness.** Role dealing and word direction use the server's CSPRNG. Clients cannot influence the seed.
4. **Votes stay secret.** During voting the server broadcasts only `{ cast, total }`. Results show totals, never who voted for whom.

## Rooms

- Host creates a room → server returns a 6-character code from an unambiguous alphabet (no 0/O, 1/I) and an invite link `https://<host>/join/<code>`.
- Players join with the code or link, choose a name and avatar, and receive a `seat` id and a `resumeToken` (random 128-bit, stored on the device).
- Host edits the config (same `GameConfig` as local play, minus players) and starts the game.

## Lifecycle and edge cases

| Situation | Behaviour |
|---|---|
| Disconnect | Seat marked `connected: false`. Game continues; the host can wait, skip that player's clue turn, or cast their vote as "skip" after a timeout. |
| Reconnect | `rejoin` with `resumeToken` restores the seat and the latest redacted view. |
| Late join | Joins as `waiting: true` (spectator) and is dealt in at the next game. |
| Host leaves | Host role passes to the longest-connected player. |
| Duplicate tabs | Latest connection for a seat wins; the older one is told it was replaced. |

## Transport

`Transport` (in `protocol.ts`) abstracts the wire so the UI can use WebSockets in production and a loopback in tests. Suggested stack: a small Node or Cloudflare Durable Objects server (one object per room) holding the state in memory with a snapshot to storage every action, so a server restart resumes rooms.

## Rough effort estimate

Server and protocol: ~1 week. Lobby, join flow and per-device play screens (reusing the current components): ~1 week. Reconnection, timeouts and moderation tools: ~3–4 days. Load and abuse testing: ~2 days.
