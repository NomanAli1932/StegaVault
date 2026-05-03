"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import ThemeToggle from "../../../components/theme-toggle"; // ✅ add

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const passwordStrength = useMemo(() => {
    let score = 0;

    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (!password) return "";
    if (score <= 1) return "Weak";
    if (score === 2 || score === 3) return "Medium";
    return "Strong";
  }, [password]);

  const passwordsMatch =
    password && confirmPassword && password === confirmPassword;

  const isFormValid =
    name &&
    email &&
    password &&
    confirmPassword &&
    passwordsMatch &&
    passwordStrength !== "Weak";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!passwordsMatch) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Account created successfully!");
        router.push("/auth/signin");
      } else {
        toast.error(data.error || "Something went wrong");
      }
    } catch {
      toast.error("Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  const strengthColor =
    passwordStrength === "Weak"
      ? "text-red-500"
      : passwordStrength === "Medium"
      ? "text-yellow-500"
      : passwordStrength === "Strong"
      ? "text-green-600"
      : "";

  return (
    <div className="min-h-screen flex items-center justify-center 
    bg-gradient-to-br from-gray-100 via-white to-gray-200 
    dark:from-gray-900 dark:via-gray-950 dark:to-black px-4">

      <div className="w-full max-w-md 
      bg-white/80 dark:bg-gray-900/80 backdrop-blur 
      shadow-xl rounded-3xl p-6 sm:p-8 
      border border-gray-100 dark:border-gray-800">

        {/* Toggle */}
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
          Create Account
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* NAME */}
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 
              rounded-xl bg-white dark:bg-gray-950 
              text-gray-700 dark:text-gray-200
              focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 
              rounded-xl bg-white dark:bg-gray-950 
              text-gray-700 dark:text-gray-200
              focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-700 
                rounded-xl bg-white dark:bg-gray-950 
                text-gray-700 dark:text-gray-200
                focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 
                text-lg text-gray-500 dark:text-gray-400 hover:text-blue-600"
              >
                {showPassword ? "🙈" : "👁"}
              </button>
            </div>

            {password && (
              <p className={`text-sm mt-1 ${strengthColor}`}>
                Strength: {passwordStrength}
              </p>
            )}
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-700 
                rounded-xl bg-white dark:bg-gray-950 
                text-gray-700 dark:text-gray-200
                focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 
                text-lg text-gray-500 dark:text-gray-400 hover:text-blue-600"
              >
                {showConfirmPassword ? "🙈" : "👁"}
              </button>
            </div>

            {confirmPassword && !passwordsMatch && (
              <p className="text-sm text-red-500 mt-1">
                Passwords do not match
              </p>
            )}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 
            text-white py-3 rounded-xl font-semibold 
            disabled:opacity-50 transition"
          >
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-center mt-6 text-sm text-gray-700 dark:text-gray-400">
          Already have an account?{" "}
          <Link
            href="/auth/signin"
            className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}