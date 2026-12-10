# Routing & APIs Lab

Covers course Modules 10-11: data fetching and React Router.

## Run

```bash
npm install
npm run dev
```

## What it demonstrates

- React Router: nested routes, `useParams`, `useNavigate`, `NavLink`, 404 route
- Protected routes with a simple auth context (redirect + return-to-page)
- Real API fetching (JSONPlaceholder) with loading/error states
- Request cleanup with `AbortController`

## Structure

- `src/App.jsx` route map
- `src/hooks/useAuth.jsx` tiny auth state persisted to localStorage
- `src/components/ProtectedRoute.jsx` route guard
- `src/pages/*` route screens
