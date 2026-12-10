import { SITE } from '../../src/config/site';

test('contact config holds the public contact channels', () => {
  expect(SITE.email).toBe('bin01677952356@gmail.com');
  expect(SITE.github).toBe('https://github.com/qnghi13');
  expect(SITE.linkedin).toBe('https://www.linkedin.com/in/ngh%E1%BB%8B-phan-2557a7391/');
  expect(SITE.cvPath).toBe('/cv.pdf');
  expect(SITE.url).toBe('https://qnghi13.cv');
});

test('site config never contains the phone number', () => {
  expect(JSON.stringify(SITE)).not.toMatch(/375885651/);
});
