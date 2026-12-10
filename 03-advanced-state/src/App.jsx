import CartDemo from "./components/CartDemo";
import ZustandDemo from "./components/ZustandDemo";

export default function App() {
  return (
    <div className="shell">
      <h1>Advanced State Lab</h1>
      <p className="muted">Same problem solved two ways: React Context + useReducer, and Zustand.</p>
      <div className="grid">
        <CartDemo />
        <ZustandDemo />
      </div>
    </div>
  );
}
