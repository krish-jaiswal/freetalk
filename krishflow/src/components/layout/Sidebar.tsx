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
    <aside className="w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col shrink-0">
      <div className="h-14 flex items-center gap-2 px-4 border-b border-gray-200 dark:border-gray-800">
        <Mic className="w-6 h-6 text-brand-600" />
        <span className="font-bold text-lg text-gray-900 dark:text-gray-100">KrishFlow</span>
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

      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
        <p className="text-xs text-gray-400 dark:text-gray-600">KrishFlow v1.0.0</p>
      </div>
    </aside>
  );
}
