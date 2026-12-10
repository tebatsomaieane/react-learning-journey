# Advanced State Lab

Covers course Module 12: advanced state management patterns.

## Run

```bash
npm install
npm run dev
```

## What it demonstrates

- **Context + `useReducer`** for shared cart state (predictable actions)
- **Zustand** for a tiny global todo store (no provider, selector-based reads)
- When to pick each: Context/Reducer for app-scoped structured state; Zustand for ergonomic cross-cutting state.

## Structure

- `src/store/cartContext.js` - cart context + `useCart` hook
- `src/components/CartProvider.jsx` - cart reducer + provider
- `src/store/useTodoStore.js` - Zustand store
- `src/components/CartDemo.jsx` / `ZustandDemo.jsx` - UI
