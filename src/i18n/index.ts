import en from './en.json';
import vi from './vi.json';

export type Locale = 'en' | 'vi';
export const LOCALES: Locale[] = ['en', 'vi'];

const dict: Record<Locale, Record<string, string>> = { en, vi };

export function t(locale: Locale, key: string): string {
  return dict[locale][key] ?? dict.en[key] ?? key;
}

const VI_PREFIX = /^\/vi(?=\/|$)/;

export function getLocale(url: URL): Locale {
  return VI_PREFIX.test(url.pathname) ? 'vi' : 'en';
}

function stripLocale(pathname: string): string {
  const rest = pathname.replace(VI_PREFIX, '');
  return rest === '' ? '/' : rest;
}

export function localizePath(path: string, locale: Locale): string {
  const clean = stripLocale(path);
  if (locale === 'en') return clean;
  return clean === '/' ? '/vi/' : `/vi${clean}`;
}

export function switchLocalePath(pathname: string, target: Locale): string {
  return localizePath(pathname, target);
}
