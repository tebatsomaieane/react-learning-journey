import { create } from "zustand";

export const useTodoStore = create((set) => ({
  todos: [
    { id: "t1", text: "Learn Context + Reducer", done: true },
    { id: "t2", text: "Learn Zustand", done: false },
  ],
  filter: "all",
  addTodo: (text) =>
    set((state) => ({
      todos: [...state.todos, { id: String(Date.now()), text, done: false }],
    })),
  toggleTodo: (id) =>
    set((state) => ({
      todos: state.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    })),
  removeTodo: (id) => set((state) => ({ todos: state.todos.filter((t) => t.id !== id) })),
  setFilter: (filter) => set({ filter }),
  clearDone: () => set((state) => ({ todos: state.todos.filter((t) => !t.done) })),
}));
