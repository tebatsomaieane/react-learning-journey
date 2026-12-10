// ============================================================================
// App.jsx
// ----------------------------------------------------------------------------
// The root component. It owns the app's shared state (current route, theme,
// completed lessons, mobile sidebar) and decides which page to render.
//
// Routing is intentionally hand-rolled with useHashRoute instead of React
// Router. That keeps the beginner folder dependency-free and demonstrates how
// routing actually works. Module 11 (later folder) replaces this with React
// Router.
// ============================================================================

import { useEffect, useMemo, useState } from "react";
import { modules } from "./data/curriculum";
import { useHashRoute } from "./hooks/useHashRoute";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useTheme } from "./hooks/useTheme";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Overview from "./pages/Overview";
import Roadmap from "./pages/Roadmap";
import ProjectsPage from "./pages/ProjectsPage";
import ModulePage from "./pages/ModulePage";
import NotFound from "./pages/NotFound";

import TaskPocket from "./projects/TaskPocket";
import Weather from "./projects/Weather";
import BudgetTracker from "./projects/BudgetTracker";

import Module01 from "./modules/Module01";
import Module02 from "./modules/Module02";
import Module03 from "./modules/Module03";
import Module04 from "./modules/Module04";
import Module05 from "./modules/Module05";
import Module06 from "./modules/Module06";
import Module07 from "./modules/Module07";
import Module08 from "./modules/Module08";
import Module09 from "./modules/Module09";

// Maps a module id to the component that renders its lesson content. Adding a
// new lesson means importing it and adding one line here.
const moduleComponents = {
  1: Module01,
  2: Module02,
  3: Module03,
  4: Module04,
  5: Module05,
  6: Module06,
  7: Module07,
  8: Module08,
  9: Module09,
};

const availableModules = modules.filter((module) => module.status === "available");

function getPageTitle(path) {
  if (path === "/") return "Overview";
  if (path === "/roadmap") return "Course roadmap";
  if (path === "/projects") return "Projects";
  if (path === "/projects/taskpocket") return "TaskPocket";
  if (path === "/projects/weather") return "Weather Forecaster";
  if (path === "/projects/budget") return "Budget Tracker";

  const match = path.match(/^\/module\/(\d+)$/);
  if (match) {
    const found = modules.find((module) => module.id === Number(match[1]));
    return found ? `Module ${found.id}: ${found.title}` : "Lesson not found";
  }

  return "Page not found";
}

export default function App() {
  const { path } = useHashRoute();
  const { theme, toggleTheme } = useTheme();

  // Completed lesson ids persist in localStorage so progress survives reloads.
  const [completed, setCompleted] = useLocalStorage("rfl-completed", []);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Start each new page at the top. This is a DOM side effect, not state, so it
  // is a good fit for an effect. The sidebar closes itself via its link handlers.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  const pageTitle = useMemo(() => getPageTitle(path), [path]);

  function toggleModuleComplete(id) {
    setCompleted((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
    );
  }

  // Decide which page to render. This is a simple switch, but it is exactly the
  // job a router library does for you.
  const moduleMatch = path.match(/^\/module\/(\d+)$/);
  let content;

  if (path === "/") {
    content = <Overview completed={completed} />;
  } else if (path === "/roadmap") {
    content = <Roadmap completed={completed} />;
  } else if (path === "/projects") {
    content = <ProjectsPage />;
  } else if (path === "/projects/taskpocket") {
    content = <TaskPocket />;
  } else if (path === "/projects/weather") {
    content = <Weather />;
  } else if (path === "/projects/budget") {
    content = <BudgetTracker />;
  } else if (moduleMatch) {
    const id = Number(moduleMatch[1]);
    const module = availableModules.find((item) => item.id === id);
    const ModuleContent = moduleComponents[id];

    if (module && ModuleContent) {
      const index = availableModules.findIndex((item) => item.id === id);
      const previous = availableModules[index - 1] ?? null;
      const next = availableModules[index + 1] ?? null;

      content = (
        <ModulePage
          module={module}
          isComplete={completed.includes(id)}
          onToggleComplete={toggleModuleComplete}
          previous={previous}
          next={next}
        >
          <ModuleContent />
        </ModulePage>
      );
    } else {
      content = <NotFound path={path} />;
    }
  } else {
    content = <NotFound path={path} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        path={path}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        completed={completed}
      />

      <div className="app-main">
        <Topbar
          title={pageTitle}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="app-content">{content}</main>

        <footer className="page-footer">
          <span>React Foundations Lab - built for learning, not just shipping.</span>
          <span>React 19 · Vite · plain CSS</span>
        </footer>
      </div>
    </div>
  );
}
