export function parseBookDeepLink(url: string): string | null {const match = url.match(/^readlist:\/\/book\/([^/?#]+)$/i); return match ? decodeURIComponent(match[1]) : null;}
