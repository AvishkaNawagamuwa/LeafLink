import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {AuthorProfile, BookDetails, BookSummary} from '../../types';
import {isValidWorkId} from '../../services/deeplink';

type OpenLibrarySearchDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
};

type OpenLibraryTextValue = string | {value?: string} | undefined;

function extractText(val: OpenLibraryTextValue): string | undefined {
  if (!val) {
    return undefined;
  }
  if (typeof val === 'string') {
    return val.trim() || undefined;
  }
  if (typeof val.value === 'string') {
    return val.value.trim() || undefined;
  }
  return undefined;
}

function parseYear(raw?: string | number): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === 'string') {
    const match = raw.match(/\b(1\d{3}|20\d{2})\b/);
    if (match) {
      return Number(match[1]);
    }
  }
  return undefined;
}

function normalizeSearchDoc(doc: OpenLibrarySearchDoc): BookSummary {
  const cleanId = String(doc.key || '').replace(/^\/works\//, '');
  return {
    id: cleanId,
    title: doc.title?.trim() || 'Untitled book',
    authors:
      doc.author_name && doc.author_name.length > 0
        ? doc.author_name
        : ['Unknown author'],
    year: doc.first_publish_year,
    firstPublishYear: doc.first_publish_year,
    coverId: doc.cover_i,
    editionCount: doc.edition_count,
  };
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://openlibrary.org',
  }),
  keepUnusedDataFor: 300,
  endpoints: builder => ({
    searchBooks: builder.query<BookSummary[], string>({
      query: query =>
        `/search.json?q=${encodeURIComponent(query.trim())}&limit=20`,
      transformResponse: (response: {docs?: OpenLibrarySearchDoc[]}) =>
        (response.docs || [])
          .filter(
            doc =>
              typeof doc.key === 'string' &&
              /^\/works\/OL\d+W$/i.test(doc.key),
          )
          .map(normalizeSearchDoc),
    }),

    getBookDetails: builder.query<BookDetails, string>({
      async queryFn(rawId, _queryApi, _extraOptions, baseQuery) {
        const workId = (rawId || '').trim();
        if (!isValidWorkId(workId)) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: 'This book link is not valid.',
            },
          };
        }

        const workResult = await baseQuery(
          `/works/${encodeURIComponent(workId)}.json`,
        );

        if (workResult.error) {
          if (workResult.error.status === 404) {
            return {
              error: {
                status: 404,
                data: 'Book details could not be found.',
              },
            };
          }
          return {
            error: workResult.error,
          };
        }

        const data = (workResult.data || {}) as Record<string, any>;
        const rawAuthorEntries: Array<{author?: {key?: string}}> = Array.isArray(
          data.authors,
        )
          ? data.authors
          : [];

        const authorIds = rawAuthorEntries
          .map(entry => entry.author?.key?.replace(/^\/authors\//, '').trim())
          .filter((id): id is string => Boolean(id))
          .slice(0, 3);

        const authorProfiles: AuthorProfile[] = [];
        if (authorIds.length > 0) {
          const authorResults = await Promise.all(
            authorIds.map(authorId =>
              baseQuery(`/authors/${encodeURIComponent(authorId)}.json`),
            ),
          );

          authorResults.forEach((res, idx) => {
            const fallbackId = authorIds[idx];
            if (!res.error && res.data) {
              const aData = res.data as Record<string, any>;
              authorProfiles.push({
                id: fallbackId,
                name:
                  typeof aData.name === 'string' && aData.name.trim()
                    ? aData.name.trim()
                    : fallbackId,
                bio: extractText(aData.bio),
                birthDate:
                  typeof aData.birth_date === 'string'
                    ? aData.birth_date
                    : undefined,
              });
            } else {
              authorProfiles.push({
                id: fallbackId,
                name: fallbackId,
              });
            }
          });
        }

        const resolvedAuthors =
          authorProfiles.length > 0
            ? authorProfiles.map(a => a.name)
            : ['Unknown author'];

        const covers: number[] = Array.isArray(data.covers)
          ? data.covers.filter((c: unknown) => typeof c === 'number' && c > 0)
          : [];

        const subjects: string[] = Array.isArray(data.subjects)
          ? data.subjects
              .filter((s: unknown): s is string => typeof s === 'string')
              .slice(0, 10)
          : [];

        const year = parseYear(data.first_publish_date);

        const details: BookDetails = {
          id: workId,
          title:
            typeof data.title === 'string' && data.title.trim()
              ? data.title.trim()
              : 'Untitled book',
          authors: resolvedAuthors,
          year,
          firstPublishYear: year,
          coverId: covers[0],
          description: extractText(data.description),
          subjects,
          isbn: Array.isArray(data.isbn_13)
            ? data.isbn_13[0]
            : Array.isArray(data.isbn_10)
            ? data.isbn_10[0]
            : undefined,
          pages:
            typeof data.number_of_pages === 'number'
              ? data.number_of_pages
              : undefined,
          authorProfiles,
        };

        return {data: details};
      },
    }),
  }),
});

export const {useSearchBooksQuery, useGetBookDetailsQuery} = booksApi;

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Unable to connect to Open Library. Please check your connection.',
): string {
  if (!error || typeof error !== 'object') {
    return fallback;
  }
  const errObj = error as Record<string, unknown>;
  if (typeof errObj.data === 'string' && errObj.data.trim()) {
    return errObj.data;
  }
  if (typeof errObj.error === 'string' && errObj.error.trim()) {
    if (errObj.status === 'FETCH_ERROR') {
      return 'Network request failed. Please check your internet connection.';
    }
    return errObj.error;
  }
  return fallback;
}
