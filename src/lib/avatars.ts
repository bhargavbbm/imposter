export const AVATARS = [
  '🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🐨', '🐙', '🦄', '🐧', '🦉', '🐢',
  '🐳', '🦖', '🐝', '🦋', '🐞', '🦔', '🐺', '🐮', '🐷', '🐰', '🐱', '🐶',
  '🍕', '🍩', '🥭', '🌶️', '🍉', '🥟', '☕', '🧋', '🌵', '🌻', '🍄', '🔥',
  '⚡', '🌙', '⭐', '🎸', '🎧', '🎲', '🏏', '⚽', '🚀', '🛸', '👑', '💎',
]

export const PLAYER_COLORS = ['teal', 'pink', 'violet', 'amber', 'sky', 'lime', 'coral', 'chalk'] as const

export function avatarFor(index: number): string {
  return AVATARS[(index * 7) % AVATARS.length]
}

export function colorFor(index: number): string {
  return PLAYER_COLORS[index % PLAYER_COLORS.length]
}

export const GROUP_EMOJIS = ['🎉', '🏠', '🎓', '🍻', '☕', '🏔️', '🪔', '🎮', '🏏', '🎬', '💼', '❤️']
export const COLLECTION_EMOJIS = ['📁', '😂', '🎓', '👨‍🏫', '🏠', '🍜', '🎬', '🗺️', '💬', '⭐', '🔥', '🤫']
