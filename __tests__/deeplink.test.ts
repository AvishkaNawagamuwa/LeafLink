import {getStateFromPath} from '@react-navigation/native';
import {
  buildBookDeepLink,
  buildBookShareMessage,
  isValidWorkId,
  parseBookDeepLink,
} from '../src/services/deeplink';
import {linking} from '../src/navigation/linking';

describe('deep-link parsing', () => {
  test('extracts the Open Library work ID from leaflink://book/<id>', () => {
    expect(parseBookDeepLink('leaflink://book/OL45804W')).toBe('OL45804W');
    expect(parseBookDeepLink('leaflink://book/OL45804W/')).toBe('OL45804W');
  });

  test('rejects foreign schemes, old ReadList links and malformed URLs', () => {
    expect(parseBookDeepLink('https://example.com/book/OL1W')).toBeNull();
    expect(parseBookDeepLink('readlist://book/OL1W')).toBeNull();
    expect(parseBookDeepLink('leaflink://author/OL1A')).toBeNull();
    expect(parseBookDeepLink('leaflink://book/')).toBeNull();
    expect(parseBookDeepLink('')).toBeNull();
  });

  test('validates work ID format before any network request', () => {
    expect(isValidWorkId('OL27448W')).toBe(true);
    expect(isValidWorkId('INVALID_WORK_ID')).toBe(false);
    expect(isValidWorkId('OL123A')).toBe(false);
  });
});

describe('share link generation', () => {
  test('build and parse are a lossless round trip', () => {
    const url = buildBookDeepLink('OL27448W');
    expect(url).toBe('leaflink://book/OL27448W');
    expect(parseBookDeepLink(url)).toBe('OL27448W');
  });

  test('share message contains title, author and deep link', () => {
    const payload = buildBookShareMessage({
      id: 'OL45804W',
      title: 'Fantastic Mr Fox',
      authors: ['Roald Dahl'],
    });
    expect(payload.message).toContain('"Fantastic Mr Fox" by Roald Dahl');
    expect(payload.message).toContain('leaflink://book/OL45804W');
    expect(payload.url).toBe('leaflink://book/OL45804W');
  });
});

describe('React Navigation linking config', () => {
  test('maps book/<id> to the Details screen with a typed bookId param', () => {
    const state = getStateFromPath('book/OL45804W', linking.config);
    const route = state?.routes[state.routes.length - 1];
    expect(route?.name).toBe('Details');
    expect(route?.params).toEqual({bookId: 'OL45804W'});
  });
});
