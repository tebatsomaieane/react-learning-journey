# Notes: Advanced State

- **Prop drilling** hurts when many layers pass data they don't use. Lift to context or a store.
- **useReducer** centralizes state transitions: `(state, action) => newState`. Great when updates have named intent.
- **Context** shares values down the tree; pair with reducer for predictable complex state.
- **Zustand** gives a small global store with selectors; components re-render only for the slice they read.
- Prefer local state first; reach for global state when data is truly shared or cross-cutting.
