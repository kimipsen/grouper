/**
 * Single source of truth for every localStorage key Grouper persists.
 * Values must stay stable: changing one orphans existing users' data.
 */
export const STORAGE_KEYS = {
  locale: 'grouper.locale',
  sessions: 'grouper_sessions',
  currentSessionId: 'grouper_current_session_id',
} as const;
