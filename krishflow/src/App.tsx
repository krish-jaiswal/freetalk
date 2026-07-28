import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { RecordingOverlay } from "@/components/overlay/RecordingOverlay";
import { Toast } from "@/components/common/Toast";
import { Home } from "@/pages/Home";
import { Settings } from "@/pages/Settings";
import { History } from "@/pages/History";
import { Prompts } from "@/pages/Prompts";
import { VoiceCommands } from "@/pages/VoiceCommands";
import { useSettingsStore } from "@/store/settingsStore";

export default function App() {
  const theme = useSettingsStore((s) => s.settings.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "dark") {
      root.classList.add("dark");
    } else if (theme === "light") {
      root.classList.add("light");
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.classList.add(prefersDark ? "dark" : "light");

      const listener = (e: MediaQueryListEvent) => {
        root.classList.remove("light", "dark");
        root.classList.add(e.matches ? "dark" : "light");
      };
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", listener);
      return () => mq.removeEventListener("change", listener);
    }
  }, [theme]);

  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/history" element={<History />} />
          <Route path="/prompts" element={<Prompts />} />
          <Route path="/voice-commands" element={<VoiceCommands />} />
        </Route>
      </Routes>
      <RecordingOverlay />
      <Toast />
    </>
  );
}
