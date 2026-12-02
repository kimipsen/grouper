import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { I18nService, LocaleCode } from './core/services/i18n.service';
import { APP_VERSION } from './core/version';

@Component({ template: '' })
class BlankPage {}

class MockI18nService {
  private readonly localeSignal = signal<LocaleCode>('en');
  readonly currentLocale = this.localeSignal.asReadonly();
  readonly setLocale = vi.fn((locale: LocaleCode) => {
    this.localeSignal.set(locale);
    return Promise.resolve();
  });

  t(key: string, params?: Record<string, string | number>): string {
    if (key === 'app.version') {
      return `Version ${params?.['version']}`;
    }
    const labels: Record<string, string> = {
      'app.title': 'Grouper',
      'app.homeLinkLabel': 'Grouper, front page',
      'app.languageLabel': 'Choose language',
      'app.sourceCode': 'Source code on GitHub',
      'app.privacyLink': 'Data storage and privacy',
    };
    return labels[key] ?? key;
  }

  getAvailableLocales(): LocaleCode[] {
    return ['en', 'da'];
  }

  // DKFDS: language names are written in their own language.
  getLocaleDisplayName(locale: LocaleCode): string {
    return locale === 'en' ? 'English' : 'Dansk';
  }
}

describe('App', () => {
  let i18n: MockI18nService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: I18nService, useClass: MockI18nService },
        { provide: APP_VERSION, useValue: 'v1.2.3 (abc1234)' },
        provideRouter([
          { path: 'sessions', component: BlankPage },
          { path: 'session/:id', component: BlankPage },
          { path: 'privacy', component: BlankPage },
        ]),
      ],
    }).compileComponents();
  });

  // Injecting here, not in beforeEach, lets a test override providers before rendering.
  async function render(url: string) {
    i18n = TestBed.inject(I18nService) as unknown as MockI18nService;
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return { fixture, root: fixture.nativeElement as HTMLElement };
  }

  const languageLinks = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<HTMLAnchorElement>('footer .language-switcher li a'));

  it('renders a DKFDS header whose solution title links to the sessions page', async () => {
    const { root } = await render('/sessions');
    const homeLink = root.querySelector('header.header .solution-info .solution-heading a');

    expect(homeLink?.textContent?.trim()).toBe('Grouper');
    expect(homeLink?.getAttribute('href')).toBe('/sessions');
    expect(root.querySelectorAll('header button')).toHaveLength(0);
  });

  it('lists languages in their own language, current first and marked as current', async () => {
    const { root } = await render('/sessions');
    const links = languageLinks(root);

    expect(links.map((link) => [link.textContent?.trim(), link.getAttribute('lang'), link.getAttribute('aria-current')])).toEqual([
      ['English', 'en', 'true'],
      ['Dansk', 'da', null],
    ]);
    expect(links[0].querySelector('svg use')?.getAttribute('href')).toContain('#check');
    expect(links[1].querySelector('svg')).toBeNull();
  });

  it('keeps the current page in the language links', async () => {
    const { root } = await render('/session/s1');

    expect(languageLinks(root).map((link) => link.getAttribute('href'))).toEqual([
      '/session/s1?lang=en',
      '/session/s1?lang=da',
    ]);
  });

  it('switches language from the ?lang= query parameter and reorders the list', async () => {
    const { fixture, root } = await render('/sessions?lang=da');

    expect(i18n.setLocale).toHaveBeenCalledWith('da');
    await fixture.whenStable();
    expect(languageLinks(root).map((link) => link.textContent?.trim())).toEqual(['Dansk', 'English']);
  });

  it.each(['/sessions?lang=fr', '/sessions?lang=en', '/sessions'])('does not change language for %s', async (url) => {
    await render(url);

    expect(i18n.setLocale).not.toHaveBeenCalled();
  });

  it('shows the build version in the DKFDS footer', async () => {
    const { root } = await render('/sessions');

    expect(root.querySelector('footer .footer .app-version')?.textContent?.trim()).toBe('Version v1.2.3 (abc1234)');
    expect(root.querySelector('footer .footer .app-version a')).toBeNull();
  });

  it('follows the DKFDS footer order: footer content, then the language switcher', async () => {
    const { root } = await render('/sessions');
    const sections = Array.from(root.querySelectorAll('footer > div')).map((element) => element.className);

    expect(sections).toEqual(['footer', 'language-switcher']);
  });

  it('links to the GitHub repository from the footer', async () => {
    const { root } = await render('/sessions');
    const link = root.querySelector<HTMLAnchorElement>('footer .footer .inline-list a.app-source-link');

    expect(link?.textContent?.trim()).toBe('Source code on GitHub');
    expect(link?.getAttribute('href')).toBe('https://github.com/kimipsen/grouper');
    expect(link?.getAttribute('target')).toBeNull();
  });

  it('links to the privacy page from the footer', async () => {
    const { root } = await render('/sessions');
    const link = root.querySelector<HTMLAnchorElement>('footer .footer .inline-list a.app-privacy-link');

    expect(link?.textContent?.trim()).toBe('Data storage and privacy');
    expect(link?.getAttribute('href')).toBe('/privacy');
    expect(link?.getAttribute('aria-current')).toBeNull();
  });

  it('marks the privacy link as the current page on /privacy', async () => {
    const { root } = await render('/privacy');

    expect(root.querySelector('footer .footer a.app-privacy-link')?.getAttribute('aria-current')).toBe('page');
  });

  it('keeps ?lang= on the current path in the language links on /privacy', async () => {
    const { root } = await render('/privacy');

    expect(languageLinks(root).map((link) => link.getAttribute('href'))).toEqual(['/privacy?lang=en', '/privacy?lang=da']);
  });

  it('links a release version to its GitHub release', async () => {
    TestBed.overrideProvider(APP_VERSION, { useValue: 'v1.2.3' });
    const { root } = await render('/sessions');
    const link = root.querySelector<HTMLAnchorElement>('footer .footer .app-version a');

    expect(link?.textContent?.trim()).toBe('Version v1.2.3');
    expect(link?.getAttribute('href')).toBe('https://github.com/kimipsen/grouper/releases/tag/v1.2.3');
  });
});
