import { NavLink } from "react-router-dom";
import {
  Home,
  Settings,
  Clock,
  FileText,
  MessageSquare,
  Mic,
} from "lucide-react";
import clsx from "clsx";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/history", icon: Clock, label: "History" },
  { path: "/prompts", icon: FileText, label: "Prompts" },
  { path: "/voice-commands", icon: MessageSquare, label: "Commands" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  return (
    <aside className="w-52 bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-800 flex flex-col shrink-0">
      <div className="h-14 flex items-center gap-2 px-4 border-b border-zinc-200 dark:border-zinc-800">
        <Mic className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
        <span className="font-semibold text-base text-zinc-900 dark:text-zinc-100">KrishFlow</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              clsx("sidebar-link", isActive && "sidebar-link-active")
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800">
        <p className="text-xs text-zinc-400 dark:text-zinc-500">KrishFlow v1.0.0</p>
      </div>
    </aside>
  );
}
