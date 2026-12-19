# Notes

- State is a plain array in memory; every mutation saves then re-renders. For this size it's simple and predictable.
- `store.ts` guards `localStorage` reads so bad/old data doesn't crash the app.
- URLs are validated with `new URL()` and restricted to http(s).
