import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Route, Router, provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { DataPrivacy } from './features/privacy/data-privacy';
import { SessionService } from './core/services/session.service';

// Components are stubbed: only routing (paths, redirects, titles) is exercised.
// SessionDetail itself is not rendered here.
@Component({ template: '' })
class BlankPage {}

// Keep path, redirectTo, pathMatch and title; replace the lazy loadComponent with a stub.
const stubbedRoutes: Route[] = routes.map((route) => {
  const { loadComponent, ...rest } = route;
  return loadComponent ? { ...rest, component: BlankPage } : rest;
});

describe('app routes', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(stubbedRoutes),
        { provide: SessionService, useValue: { sessions: () => [{ id: 's1', name: 'Session one' }] } },
      ],
    });
    router = TestBed.inject(Router);
  });

  it.each([
    ['/', '/sessions'],
    ['/sessions', '/sessions'],
    ['/session/s1', '/session/s1'],
    ['/privacy', '/privacy'],
  ])('navigates %s to %s', async (from, expected) => {
    await router.navigateByUrl(from);

    expect(router.url).toBe(expected);
  });

  it.each(['/unknown', '/a/deep/unknown/path', '/sessions/extra', '/session'])(
    'redirects unmatched url %s to /sessions',
    async (url) => {
      await router.navigateByUrl(url);

      expect(router.url).toBe('/sessions');
    },
  );

  it('declares the privacy route with a title key before the wildcard route', () => {
    const paths = routes.map((route) => route.path);
    const privacy = routes.find((route) => route.path === 'privacy');

    expect(privacy?.title).toBe('privacy.title');
    expect(privacy?.loadComponent).toBeDefined();
    expect(paths.indexOf('privacy')).toBeGreaterThan(-1);
    expect(paths.indexOf('privacy')).toBeLessThan(paths.indexOf('**'));
  });

  it('lazy-loads the DataPrivacy component for the privacy route', async () => {
    const privacy = routes.find((route) => route.path === 'privacy');
    const component = await (privacy?.loadComponent as () => Promise<unknown>)();

    expect(component).toBe(DataPrivacy);
  });
});
