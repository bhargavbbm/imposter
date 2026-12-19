/**
 * Online multiplayer contract (not wired up in v1; local pass-and-play ships first).
 *
 * The server is authoritative and runs the same pure engine (src/engine) as the app.
 * Clients never receive the full GameState: the server sends each device only
 * `viewFor(state, playerId)`, so other players' words cannot be read from network traffic.
 * See docs/ONLINE.md for the full design.
 */
import type { Ballot, GameConfig, PlayerView } from '../engine'

export type RoomCode = string // 6 chars, no ambiguous letters (e.g. "K7QF2M")

/** Messages a device sends. Every message carries the sender's session token in the transport layer. */
export type ClientMessage =
  | { t: 'create-room'; name: string; avatar: string }
  | { t: 'join-room'; code: RoomCode; name: string; avatar: string }
  | { t: 'rejoin'; code: RoomCode; seat: string; resumeToken: string }
  | { t: 'update-config'; config: Omit<GameConfig, 'players'> } // host only
  | { t: 'kick'; seat: string } // host only
  | { t: 'start-game' } // host only
  | { t: 'ack-word' } // I have seen my word
  | { t: 'next-clue' } // current speaker or host
  | { t: 'start-vote' } // host
  | { t: 'cast-vote'; ballot: Ballot }
  | { t: 'guess'; word: string }
  | { t: 'judge-guess'; correct: boolean } // host overrides the fuzzy matcher
  | { t: 'next-game' } // host
  | { t: 'leave' }

/** Messages the server sends. `view` is always redacted for the receiving seat. */
export type ServerMessage =
  | { t: 'room'; code: RoomCode; hostSeat: string; seats: SeatInfo[]; config: Omit<GameConfig, 'players'> }
  | { t: 'joined'; seat: string; resumeToken: string }
  | { t: 'view'; view: PlayerView; version: number }
  | { t: 'vote-progress'; cast: number; total: number } // never who voted for whom
  | { t: 'error'; code: 'room-not-found' | 'room-full' | 'game-in-progress' | 'not-host' | 'invalid'; message: string }

export interface SeatInfo {
  seat: string
  name: string
  avatar: string
  connected: boolean
  /** Joined after the game started: spectates until the next game. */
  waiting: boolean
}

/** Transport abstraction so the UI can talk to WebSocket, WebRTC or a local loopback in tests. */
export interface Transport {
  send(msg: ClientMessage): void
  onMessage(handler: (msg: ServerMessage) => void): () => void
  close(): void
}
