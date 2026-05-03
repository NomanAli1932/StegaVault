// app/page.tsx
import Link from "next/link";
import ThemeToggle from "../components/theme-toggle"; // ✅ add this

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-950">
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">

        {/* Toggle Button */}
        <div className="flex justify-end mb-6">
          <ThemeToggle />
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          StegoSecure
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8">
          Hide your secret messages inside images with military-grade security
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/auth/signin"
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition text-base sm:text-lg"
          >
            Sign In
          </Link>

          <Link
            href="/auth/signup"
            className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 border-2 border-blue-600 text-blue-600 dark:text-blue-400 rounded-xl font-semibold hover:bg-blue-50 dark:hover:bg-gray-800 transition text-base sm:text-lg"
          >
            Create Account
          </Link>
        </div>

        {/* Features */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 text-left">
          
          <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-2xl shadow border border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-lg sm:text-xl mb-3 text-black dark:text-white">
              🔒 Secure Encryption
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Messages are encrypted before hiding
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-2xl shadow border border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-lg sm:text-xl mb-3 text-black dark:text-white">
              🖼️ Image Steganography
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Hide data without visible changes
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-2xl shadow border border-gray-100 dark:border-gray-800">
            <h3 className="font-semibold text-lg sm:text-xl mb-3 text-black dark:text-white">
              🔑 Key Based
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
              Only key holders can extract message
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}