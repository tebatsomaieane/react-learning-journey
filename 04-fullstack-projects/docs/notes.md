# Notes: Full-Stack Basics

- **Client/server split**: the React app handles UI; the API owns data and rules.
- **REST**: resources (notes) addressed by URLs; verbs map to actions (GET list, POST create, DELETE remove).
- **Validation** belongs on the server (never trust the client alone).
- **Dev proxy** lets the client call `/api/*` without CORS headaches during development.
- This uses a JSON file for persistence to stay dependency-light; a real app would use a database.
