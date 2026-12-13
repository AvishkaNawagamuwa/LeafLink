export type BookSummary = {id: string; title: string; authors: string[]; year?: number; coverId?: number; firstPublishYear?: number; editionCount?: number};
export type BookDetails = BookSummary & {description?: string; subjects: string[]; isbn?: string; pages?: number};
export type User = {id: number; username: string; email: string; firstName: string; lastName: string; image?: string};
