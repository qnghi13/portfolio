import { t, getLocale, localizePath, switchLocalePath } from '../../src/i18n';
import en from '../../src/i18n/en.json';
import vi from '../../src/i18n/vi.json';

test('getLocale reads the /vi prefix, defaults to en', () => {
  expect(getLocale(new URL('https://qnghi13.cv/vi/projects/da-agent'))).toBe('vi');
  expect(getLocale(new URL('https://qnghi13.cv/vi'))).toBe('vi');
  expect(getLocale(new URL('https://qnghi13.cv/'))).toBe('en');
  expect(getLocale(new URL('https://qnghi13.cv/video'))).toBe('en');
});

test('localizePath prefixes only vi', () => {
  expect(localizePath('/projects/da-agent', 'vi')).toBe('/vi/projects/da-agent');
  expect(localizePath('/', 'vi')).toBe('/vi/');
  expect(localizePath('/', 'en')).toBe('/');
  expect(localizePath('/projects/da-agent', 'en')).toBe('/projects/da-agent');
});

test('switchLocalePath keeps the same page', () => {
  expect(switchLocalePath('/vi/projects/da-agent', 'en')).toBe('/projects/da-agent');
  expect(switchLocalePath('/vi/projects/da-agent/', 'en')).toBe('/projects/da-agent/');
  expect(switchLocalePath('/vi/', 'en')).toBe('/');
  expect(switchLocalePath('/vi', 'en')).toBe('/');
  expect(switchLocalePath('/', 'vi')).toBe('/vi/');
  expect(switchLocalePath('/projects/legal-rag', 'vi')).toBe('/vi/projects/legal-rag');
  expect(switchLocalePath('/projects/legal-rag', 'en')).toBe('/projects/legal-rag');
});

test('en and vi have the same keys', () => {
  expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort());
});

test('t falls back to en, then to the key', () => {
  expect(t('vi', 'nav.projects')).toBe((vi as Record<string, string>)['nav.projects']);
  expect(t('en', 'nav.projects')).toBe('Projects');
  expect(t('vi', 'missing.key')).toBe('missing.key');
});
