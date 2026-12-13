export const APP_SCHEME = 'leaflink';

export function isValidWorkId(workId: string): boolean {
  return /^OL\d+W$/i.test(workId.trim());
}

export function parseBookDeepLink(url: string): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }
  const match = url.trim().match(/^leaflink:\/\/book\/([^/?#]+)\/?$/i);
  if (!match) {
    return null;
  }
  try {
    const decoded = decodeURIComponent(match[1]).trim();
    return decoded.length > 0 ? decoded : null;
  } catch {
    return null;
  }
}

export function buildBookDeepLink(workId: string): string {
  const cleanId = workId.trim();
  return `${APP_SCHEME}://book/${encodeURIComponent(cleanId)}`;
}

export function buildBookShareMessage(book: {
  id: string;
  title: string;
  authors: string[];
}): {title: string; message: string; url: string} {
  const url = buildBookDeepLink(book.id);
  const authorLine =
    book.authors.length > 0 ? book.authors.join(', ') : 'Unknown author';
  const message = `Check out "${book.title}" by ${authorLine} on LeafLink!\n${url}`;
  return {
    title: `${book.title} — LeafLink`,
    message,
    url,
  };
}
