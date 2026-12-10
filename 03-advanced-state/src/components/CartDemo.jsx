import { useCart } from "../store/cartContext";
import { CartProvider } from "./CartProvider";

const PRODUCTS = [
  { id: "p1", name: "Notebook", price: 6 },
  { id: "p2", name: "Pen set", price: 4 },
  { id: "p3", name: "Backpack", price: 28 },
];

function CartInner() {
  const { state, dispatch, total } = useCart();
  return (
    <div className="card">
      <h2>Context + useReducer (Cart)</h2>
      <p className="muted">Shared state without prop drilling.</p>
      <div className="row" style={{ marginBottom: 12 }}>
        {PRODUCTS.map((p) => (
          <button key={p.id} className="btn secondary" onClick={() => dispatch({ type: "add", item: p })}>
            Add {p.name} (${p.price})
          </button>
        ))}
      </div>
      <ul className="list">
        {state.items.length === 0 && <li className="muted">Cart is empty.</li>}
        {state.items.map((i) => (
          <li key={i.id}>
            <span>{i.name} <span className="pill">x{i.qty}</span></span>
            <button className="btn secondary" onClick={() => dispatch({ type: "remove", id: i.id })}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
        <strong>Total: ${total}</strong>
        <button className="btn" onClick={() => dispatch({ type: "clear" })}>Clear</button>
      </div>
    </div>
  );
}

export default function CartDemo() {
  return <CartProvider><CartInner /></CartProvider>;
}

