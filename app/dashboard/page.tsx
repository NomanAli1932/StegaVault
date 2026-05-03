"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Image, Key, Clock } from "lucide-react";
import ThemeToggle from "../../components/theme-toggle";

type HistoryItem = {
  _id: string;
  type: "encode" | "decode";
  originalMessage?: string;
  key: string;
  createdAt: string;
  imageName?: string;
};

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }

    if (status === "authenticated") {
      fetchHistory();
    }
  }, [status, router]);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");

      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Failed to load history");
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-950">
        Loading...
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-gray-200 
    dark:from-gray-900 dark:via-gray-950 dark:to-black"
    >
      {/* Navbar */}
      <nav
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b 
      border-gray-100 dark:border-gray-800 px-4 sm:px-6 md:px-10 py-4 
      flex flex-wrap justify-between items-center gap-4 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 
          rounded-xl flex items-center justify-center shadow"
          >
            <Image className="text-white" size={22} />
          </div>

          <h1
            className="text-lg sm:text-xl md:text-2xl font-bold 
          text-gray-900 dark:text-white tracking-tight"
          >
            StegoNest
          </h1>
        </div>

        <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
          <ThemeToggle />

          <span className="text-sm sm:text-base text-gray-800 dark:text-gray-300">
            Welcome, <strong>{session.user?.name}</strong>
          </span>

          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-2 px-4 py-2 text-red-600 
            hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg 
            text-sm sm:text-base transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      {/* Main */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Heading */}
        <h2
          className="text-2xl sm:text-3xl md:text-4xl font-bold 
        text-gray-900 dark:text-white mb-8 sm:mb-10"
        >
          Dashboard
        </h2>

        {/* Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-10 sm:mb-12">
          {/* Encode */}
          <div
            onClick={() => router.push("/encode")}
            className="group cursor-pointer 
            bg-white/90 dark:bg-gray-900/80 backdrop-blur 
            p-6 sm:p-8 md:p-10 rounded-3xl shadow-md hover:shadow-2xl 
            transition-all duration-300 hover:-translate-y-1 
            border border-gray-100 dark:border-gray-800 flex flex-col justify-between"
          >
            <div>
              <Image
                className="text-blue-600 mb-5 group-hover:scale-110 transition"
                size={42}
              />

              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                Encode Message
              </h3>

              <p className="text-gray-700 dark:text-gray-400 mt-2 text-sm sm:text-base">
                Hide secret message inside an image securely
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-blue-600 font-semibold text-sm sm:text-base hover:bg-blue-600 hover:text-white hover:px-3 hover:py-1 hover:rounded">
                Encode
              </span>

              <span className="text-blue-600 text-xl group-hover:translate-x-1 transition">
                →
              </span>
            </div>
          </div>

          {/* Decode */}
          <div
            onClick={() => router.push("/decode")}
            className="group cursor-pointer 
            bg-white/90 dark:bg-gray-900/80 backdrop-blur 
            p-6 sm:p-8 md:p-10 rounded-3xl shadow-md hover:shadow-2xl 
            transition-all duration-300 hover:-translate-y-1 
            border border-gray-100 dark:border-gray-800 flex flex-col justify-between"
          >
            <div>
              <Key
                className="text-emerald-600 mb-5 group-hover:scale-110 transition"
                size={42}
              />

              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                Decode Message
              </h3>

              <p className="text-gray-700 dark:text-gray-400 mt-2 text-sm sm:text-base">
                Extract hidden messages from images
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <span className="text-emerald-600 font-semibold text-sm sm:text-base hover:bg-emerald-600 hover:text-white hover:px-3 hover:py-1 hover:rounded">
                Decode
              </span>

              <span className="text-emerald-600 text-xl group-hover:translate-x-1 transition">
                →
              </span>
            </div>
          </div>
        </div>

        {/* History */}
        <div>
          <h3
            className="text-xl sm:text-2xl font-semibold 
          text-gray-900 dark:text-white mb-6 flex items-center gap-3"
          >
            <Clock /> Recent Activity
          </h3>

          {history.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-10 sm:py-12">
              No activity yet. Start encoding or decoding!
            </p>
          ) : (
            <div className="grid gap-4">
              {history.slice(0, 6).map((item) => (
                <div
                  key={item._id}
                  className="bg-white/90 dark:bg-gray-900/80 backdrop-blur 
                  p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row 
                  sm:justify-between sm:items-center gap-3 
                  shadow-sm hover:shadow-md transition 
                  border border-gray-100 dark:border-gray-800"
                >
                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${
                        item.type === "encode"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                          : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                      }`}
                    >
                      {item.type.toUpperCase()}
                    </span>

                    <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 break-words">
                      {item.originalMessage
                        ? item.originalMessage.substring(0, 60) + "..."
                        : "Message processed"}
                    </p>
                  </div>

                  <div className="text-left sm:text-right text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}