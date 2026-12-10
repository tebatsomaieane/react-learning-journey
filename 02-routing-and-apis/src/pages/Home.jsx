export default function Home() {
  return (
    <div className="stack">
      <h1>Routing & APIs</h1>
      <p className="muted">
        This mini-app demonstrates React Router (nested routes, params, navigation,
        protected routes, 404) and real API fetching with loading/error states.
      </p>
      <div className="card">
        <h3>What to try</h3>
        <ul>
          <li>Visit <strong>Users</strong> (you&apos;ll be asked to log in first).</li>
          <li>Log in with any name, then browse users fetched from JSONPlaceholder.</li>
          <li>Open a user to see a dynamic route (<code>/users/:id</code>).</li>
          <li>Try a bad URL to see the 404 page.</li>
        </ul>
      </div>
    </div>
  );
}
