"use client";

import { useTheme } from "@/components/theme-provider";

export default function ThemeToggle() {
const { theme, toggleTheme } = useTheme();

return ( <button
   onClick={toggleTheme}
   className="px-3 py-2 rounded-lg border text-sm
   bg-white text-black dark:bg-gray-900 dark:text-white
   border-gray-300 dark:border-gray-700"
 >
{theme === "dark" ? "🌙 Dark" : "☀️ Light"} </button>
);
}
