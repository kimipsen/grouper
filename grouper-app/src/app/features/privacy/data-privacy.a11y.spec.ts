import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/services/i18n.service';
import { getAxeViolations } from '../../../testing/axe';
import { DataPrivacy } from './data-privacy';

class MockI18nService {
  t(key: string): string {
    const labels: Record<string, string> = {
      'privacy.title': 'Data storage and privacy',
      'privacy.intro': 'Grouper keeps your data in your own browser.',
      'privacy.stored.heading': 'What is stored',
      'privacy.stored.intro': 'Grouper saves the following:',
      'privacy.stored.locale': 'the language you have chosen.',
      'privacy.stored.sessions': 'your saved sessions.',
      'privacy.stored.currentSession': 'which session is open.',
      'privacy.device.heading': 'It stays on your device',
      'privacy.device.body': 'Nothing is sent to a server.',
      'privacy.noTracking.heading': 'No cookies or tracking',
      'privacy.noTracking.body': 'Grouper sets no cookies.',
      'privacy.remove.heading': 'How to remove your data',
      'privacy.remove.body': 'Delete sessions or clear site data.',
    };
    return labels[key] ?? key;
  }
}

describe('DataPrivacy accessibility', () => {
  it('has no axe violations', async () => {
    await TestBed.configureTestingModule({
      imports: [DataPrivacy],
      providers: [{ provide: I18nService, useClass: MockI18nService }],
    }).compileComponents();

    const fixture = TestBed.createComponent(DataPrivacy);
    fixture.detectChanges();

    expect(await getAxeViolations(fixture.nativeElement as HTMLElement)).toEqual([]);
  });
});
