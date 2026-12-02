import { STORAGE_KEYS } from './storage-keys';

describe('STORAGE_KEYS', () => {
  it('keeps the persisted key names unchanged', () => {
    expect(STORAGE_KEYS).toEqual({
      locale: 'grouper.locale',
      sessions: 'grouper_sessions',
      currentSessionId: 'grouper_current_session_id',
    });
  });

  it('has unique key values', () => {
    const values = Object.values(STORAGE_KEYS);
    expect(new Set(values).size).toBe(values.length);
  });
});
