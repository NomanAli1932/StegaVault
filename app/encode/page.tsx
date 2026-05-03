"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Upload, Download, Lock } from "lucide-react";
import CryptoJS from "crypto-js";
import ThemeToggle from "../../components/theme-toggle";

export default function Encode() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [encryptionKey, setEncryptionKey] = useState("");
  const [encodedImageUrl, setEncodedImageUrl] = useState<string | null>(null);
  const [isEncoding, setIsEncoding] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
      setEncodedImageUrl(null);
    }
  };

  const generateKey = () => {
    const newKey = CryptoJS.lib.WordArray.random(16).toString();
    setEncryptionKey(newKey);
    return newKey;
  };

  const handleEncode = async () => {
    if (!image) return toast.error("Please upload an image");
    if (!message.trim()) return toast.error("Please enter a secret message");

    setIsEncoding(true);

    try {
      const key = encryptionKey || generateKey();

      const encrypted = CryptoJS.AES.encrypt(message, key).toString();
      const dataToHide = encrypted + "|KEY:" + key;

      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          const canvas = document.createElement("canvas");

          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext("2d", {
            willReadFrequently: true,
          })!;

          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
          );

          const data = imageData.data;

          let binaryMsg = "";

          for (let i = 0; i < dataToHide.length; i++) {
            binaryMsg += dataToHide
              .charCodeAt(i)
              .toString(2)
              .padStart(8, "0");
          }

          binaryMsg += "00000000";

          let index = 0;

          for (
            let i = 0;
            i < data.length && index < binaryMsg.length;
            i += 4
          ) {
            data[i] = (data[i] & ~1) | parseInt(binaryMsg[index++]);
          }

          ctx.putImageData(imageData, 0, 0);

          const encodedUrl = canvas.toDataURL("image/png");

          setEncodedImageUrl(encodedUrl);

          fetch("/api/history", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              type: "encode",
              originalMessage: message,
              encryptedData: encrypted,
              key: key,
              imageName: image.name,
            }),
          });

          toast.success("Message encoded successfully!");
        };

        img.src = e.target?.result as string;
      };

      reader.readAsDataURL(image);
    } catch {
      toast.error("Encoding failed");
    } finally {
      setIsEncoding(false);
    }
  };

  const downloadEncodedImage = () => {
    if (!encodedImageUrl) return;

    const a = document.createElement("a");

    a.href = encodedImageUrl;
    a.download = `stegosecure-${Date.now()}.png`;

    a.click();
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
    dark:from-gray-900 dark:via-gray-950 dark:to-black pb-12"
    >
      {/* Navbar */}
      <nav
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b 
      border-gray-200 dark:border-gray-800 px-4 sm:px-6 md:px-10 py-4 
      flex items-center justify-between shadow-sm"
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-blue-600 hover:text-blue-700 transition"
          >
            <ArrowLeft size={24} />
          </button>

          <h1
            className="text-lg sm:text-xl md:text-2xl font-bold 
          text-gray-900 dark:text-white flex items-center gap-3"
          >
            <Lock className="text-blue-600" /> Encode Secret Message
          </h1>
        </div>

        <ThemeToggle />
      </nav>

      {/* Main */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
          {/* LEFT */}
          <div className="space-y-8">
            {/* Upload */}
            <div>
              <label
                className="block text-base sm:text-lg font-semibold 
              text-gray-900 dark:text-white mb-3"
              >
                1. Upload Cover Image
              </label>

              <div
                className="border-2 border-dashed border-gray-300 dark:border-gray-700 
              rounded-3xl p-6 sm:p-10 text-center 
              bg-white/70 dark:bg-gray-900/50 hover:border-blue-400 transition"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="img"
                />

                <label htmlFor="img" className="cursor-pointer block">
                  <Upload
                    size={50}
                    className="mx-auto mb-4 text-gray-500 dark:text-gray-400"
                  />

                  <p
                    className="font-medium text-gray-900 dark:text-white 
                    text-sm sm:text-lg break-words"
                  >
                    {image ? image.name : "Choose PNG or JPG image"}
                  </p>
                </label>
              </div>
            </div>

            {/* Message */}
            <div>
              <label
                className="block text-base sm:text-lg font-semibold 
              text-gray-900 dark:text-white mb-3"
              >
                2. Secret Message
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full border border-gray-300 dark:border-gray-700 
                rounded-2xl p-4 sm:p-5 
                bg-white dark:bg-gray-950 
                text-gray-900 dark:text-gray-200 
                focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Type your confidential message here..."
              />
            </div>

            {/* Key */}
            <div>
              <label
                className="block text-base sm:text-lg font-semibold 
              text-gray-900 dark:text-white mb-3"
              >
                3. Encryption Key
              </label>

              <label
                className="block text-base sm:text-lg font-semibold 
              text-red-500 dark:text-red-500 mb-3"
              >
                Save generated key in secure place for later msg decryption
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={encryptionKey}
                  onChange={(e) => setEncryptionKey(e.target.value)}
                  className="flex-1 border border-gray-300 dark:border-gray-700 
                  rounded-2xl px-4 py-3 sm:py-4 
                  bg-white dark:bg-gray-950 
                  text-gray-900 dark:text-gray-200 
                  focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Leave empty for auto-generate"
                />

                <button
                  onClick={generateKey}
                  className="px-6 sm:px-8 py-3 rounded-2xl font-semibold text-white 
                  bg-gradient-to-r from-indigo-600 to-blue-600"
                >
                  Generate
                </button>
              </div>
            </div>

            {/* Button */}
            <button
              onClick={handleEncode}
              disabled={isEncoding || !image || !message}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 
              text-white py-4 sm:py-5 rounded-2xl font-semibold 
              disabled:opacity-60 transition"
            >
              {isEncoding ? "Encoding..." : "🔒 Encode & Hide Message"}
            </button>
          </div>

          {/* RIGHT */}
          <div
            className="bg-white/80 dark:bg-gray-900/80 backdrop-blur 
          rounded-3xl shadow-md p-6 sm:p-8 flex flex-col items-center justify-center 
          min-h-[400px] sm:min-h-[500px] border border-gray-200 dark:border-gray-800"
          >
            {encodedImageUrl ? (
              <>
                <img
                  src={encodedImageUrl}
                  className="max-h-80 sm:max-h-96 rounded-2xl mb-6"
                />

                <button
                  onClick={downloadEncodedImage}
                  className="flex items-center gap-3 bg-emerald-600 text-white px-6 py-3 rounded-2xl"
                >
                  <Download /> Download Image
                </button>

                {encryptionKey && (
                  <div className="mt-6 w-full">
                    <p className="text-sm text-red-500 dark:text-red-500 mb-2 text-center">
                      <strong>Encryption Key (Save this safely)</strong>
                    </p>

                    <div
                      className="flex items-center gap-2 p-3 sm:p-4 
                      bg-white dark:bg-gray-900 
                      text-gray-900 dark:text-gray-100 
                      border border-gray-300 dark:border-gray-700 
                      rounded-2xl shadow-inner break-all"
                    >
                      <span className="flex-1 text-xs sm:text-sm break-all">
                        {encryptionKey}
                      </span>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(encryptionKey);
                        }}
                        className="shrink-0 px-3 py-1 
                          bg-blue-600 hover:bg-blue-700 
                          dark:bg-blue-500 dark:hover:bg-blue-600
                          text-white rounded-lg 
                          text-xs sm:text-sm transition"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-gray-500 dark:text-gray-400">
                <Lock size={80} className="mx-auto mb-4 opacity-30" />
                <p>Encoded image will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}