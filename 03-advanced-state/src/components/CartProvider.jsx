import { useReducer } from "react";
import { CartContext } from "../store/cartContext";

const initial = { items: [] };

function reducer(state, action) {
  switch (action.type) {
    case "add": {
      const existing = state.items.find((i) => i.id === action.item.id);
      if (existing) {
        return { items: state.items.map((i) => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i) };
      }
      return { items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case "remove":
      return { items: state.items.filter((i) => i.id !== action.id) };
    case "clear":
      return initial;
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const total = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  return <CartContext.Provider value={{ state, dispatch, total }}>{children}</CartContext.Provider>;
}

