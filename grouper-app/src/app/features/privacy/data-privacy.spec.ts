import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/services/i18n.service';
import { STORAGE_KEYS } from '../../core/storage-keys';
import { DataPrivacy } from './data-privacy';

class MockI18nService {
  t(key: string): string {
    return key;
  }
}

function render(): HTMLElement {
  TestBed.configureTestingModule({
    imports: [DataPrivacy],
    providers: [{ provide: I18nService, useClass: MockI18nService }],
  });
  const fixture = TestBed.createComponent(DataPrivacy);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('DataPrivacy', () => {
  it('renders one h1 and four h2 sections in the required order', () => {
    const root = render();

    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('privacy.title');
    expect(Array.from(root.querySelectorAll('h2')).map((h) => h.textContent?.trim())).toEqual([
      'privacy.stored.heading',
      'privacy.device.heading',
      'privacy.noTracking.heading',
      'privacy.remove.heading',
    ]);
  });

  it('names every storage key in a code element with a description', () => {
    const root = render();
    const items = Array.from(root.querySelectorAll('ul li'));

    expect(items.map((li) => li.querySelector('code')?.textContent?.trim())).toEqual([
      STORAGE_KEYS.locale,
      STORAGE_KEYS.sessions,
      STORAGE_KEYS.currentSessionId,
    ]);
    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining('privacy.stored.locale'),
      expect.stringContaining('privacy.stored.sessions'),
      expect.stringContaining('privacy.stored.currentSession'),
    ]);
  });

  it('is text only: no buttons, inputs or links', () => {
    const root = render();

    expect(root.querySelector('button, input, a')).toBeNull();
  });
});
