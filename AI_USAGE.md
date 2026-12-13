# AI usage

AI assistance was used to scaffold the React Native CLI project, draft feature boundaries, generate initial TypeScript components, and suggest tests. The assignment requirements and index mapping were independently checked against the original PDF.

One generated draft treated an Open Library search document as complete detail data. That was corrected: Details receives only `bookId`, validates it, calls `/works/<id>.json` itself, and renders missing metadata safely. A draft also suggested AsyncStorage for a token; that was rejected because the rubric requires secure storage, so the final implementation uses React Native Keychain for tokens and AsyncStorage only for favourites/theme.

I remain responsible for reviewing, testing, explaining, and demonstrating every submitted line.
