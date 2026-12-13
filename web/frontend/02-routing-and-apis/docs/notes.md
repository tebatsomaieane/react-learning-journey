# Notes: Routing & APIs

- **Client routing** keeps navigation inside the SPA; the browser URL changes without a full reload.
- **Dynamic routes** (`/users/:id`) map one screen to many resources; read params with `useParams`.
- **Protected routes** render a redirect when auth is missing and remember where the user wanted to go.
- **Fetching** needs three states: loading, error, success. Always handle all three.
- **AbortController** cancels an in-flight fetch when a component unmounts or the param changes, preventing stale updates.
