import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { App } from '../app';
import { DataPrivacy } from '../features/privacy/data-privacy';
import { I18nService } from './services/i18n.service';
import { SessionStorageService } from './services/session-storage.service';
import { StorageService } from './services/storage.service';
import { STORAGE_KEYS } from './storage-keys';
import en from '../../assets/i18n/en.json';
import da from '../../assets/i18n/da.json';

class MockI18nService {
  currentLocale = () => 'en' as const;

  t(key: string): string {
    return key;
  }

  getAvailableLocales(): ('en' | 'da')[] {
    return ['en', 'da'];
  }

  getLocaleDisplayName(locale: 'en' | 'da'): string {
    return locale;
  }

  setLocale(): Promise<void> {
    return Promise.resolve();
  }
}

function persistedKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key !== null) {
      keys.push(key);
    }
  }
  return keys.sort();
}

function getPath(dictionary: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((node, part) => {
    return node !== null && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined;
  }, dictionary);
}

const STORED_DESCRIPTION_KEYS = [
  'privacy.stored.locale',
  'privacy.stored.sessions',
  'privacy.stored.currentSession',
] as const;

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

describe('storage key drift guard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('persists exactly the keys listed in the registry', async () => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    const i18n = TestBed.inject(I18nService);
    const sessionStorageService = TestBed.inject(SessionStorageService);
    const storage = TestBed.inject(StorageService);
    const httpMock = TestBed.inject(HttpTestingController);

    const localePromise = i18n.setLocale('da');
    httpMock.expectOne('assets/i18n/da.json').flush({});
    await localePromise;
    sessionStorageService.saveSessions([]);
    sessionStorageService.saveCurrentSessionId('session-1');

    // isAvailable() writes and removes the transient __storage_test__ key.
    // Running it before the assertion shows that key does not persist.
    expect(storage.isAvailable()).toBe(true);

    expect(persistedKeys()).toEqual(Object.values(STORAGE_KEYS).sort());
    httpMock.verify();
  });

  it('shows every registry key on the rendered notice page', () => {
    TestBed.configureTestingModule({
      imports: [DataPrivacy],
      providers: [{ provide: I18nService, useClass: MockI18nService }],
    });
    const fixture = TestBed.createComponent(DataPrivacy);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    for (const key of Object.values(STORAGE_KEYS)) {
      expect(text).toContain(key);
    }
  });

  it.each([
    ['en', en],
    ['da', da],
  ])('has a non-empty %s description for every registry entry', (_locale, dictionary) => {
    expect(STORED_DESCRIPTION_KEYS).toHaveLength(Object.keys(STORAGE_KEYS).length);
    for (const descriptionKey of STORED_DESCRIPTION_KEYS) {
      const value = getPath(dictionary, descriptionKey);
      expect(typeof value).toBe('string');
      expect((value as string).trim()).not.toBe('');
    }
  });
});

describe('no cookies (FR-6)', () => {
  it('sets no cookie when rendering the app shell and the notice page', async () => {
    document.cookie.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0]?.trim();
      if (name) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      }
    });

    await TestBed.configureTestingModule({
      imports: [App, DataPrivacy, RouterTestingModule],
      providers: [{ provide: I18nService, useClass: MockI18nService }],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    TestBed.createComponent(App).detectChanges();
    TestBed.createComponent(DataPrivacy).detectChanges();

    expect(document.cookie).toBe('');
  });
});
