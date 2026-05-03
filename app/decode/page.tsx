"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Upload, Eye } from "lucide-react";
import CryptoJS from "crypto-js";
import ThemeToggle from "../../components/theme-toggle";

export default function Decode() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  const [image, setImage] = useState<File | null>(null);
  const [inputKey, setInputKey] = useState("");
  const [decodedMessage, setDecodedMessage] = useState("");
  const [isDecoding, setIsDecoding] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setImage(e.target.files[0]);
      setDecodedMessage("");
    }
  };

  const handleDecode = async () => {
    if (!image) return toast.error("Please upload an image");
    if (!inputKey) return toast.error("Please enter the encryption key");

    setIsDecoding(true);

    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = async () => {
          try {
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

            let binaryString = "";

            for (let i = 0; i < data.length; i += 4) {
              binaryString += (data[i] & 1).toString();
            }

            let extractedText = "";

            for (let i = 0; i < binaryString.length; i += 8) {
              const byte = binaryString.slice(i, i + 8);

              if (byte.length < 8) break;

              const charCode = parseInt(byte, 2);

              if (charCode === 0) break;

              extractedText += String.fromCharCode(charCode);
            }

            if (!extractedText.includes("|KEY:")) {
              toast.error("No hidden message found");
              setIsDecoding(false);
              return;
            }

            const [encryptedData, keyPart] =
              extractedText.split("|KEY:");

            const extractedKey = keyPart.trim();

            if (extractedKey !== inputKey) {
              toast.error("Incorrect encryption key!");
              setIsDecoding(false);
              return;
            }

            const decrypted = CryptoJS.AES.decrypt(
              encryptedData,
              inputKey
            );

            const originalMessage = decrypted.toString(
              CryptoJS.enc.Utf8
            );

            setDecodedMessage(originalMessage);

            await fetch("/api/history", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                type: "decode",
                originalMessage,
                encryptedData,
                key: inputKey,
              }),
            });

            toast.success("Message decoded successfully!");
          } catch {
            toast.error("Failed to process image");
          } finally {
            setIsDecoding(false);
          }
        };

        img.src = e.target?.result as string;
      };

      reader.readAsDataURL(image);
    } catch {
      toast.error("Decoding failed");
      setIsDecoding(false);
    }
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
      className="min-h-screen bg-gradient-to-br 
    from-gray-100 via-white to-gray-200 
    dark:from-gray-900 dark:via-gray-950 dark:to-black pb-12"
    >
      {/* Navbar */}
      <nav
        className="bg-white/80 dark:bg-gray-900/80 backdrop-blur border-b 
      border-gray-200 dark:border-gray-800 px-4 sm:px-6 md:px-10 py-4 shadow-sm"
      >
        <div className="flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="text-emerald-600 hover:text-emerald-700 transition"
            >
              <ArrowLeft size={22} />
            </button>

            <div className="flex items-center gap-2">
              <Eye className="text-emerald-600 sm:mr-2" size={22} />

              <h1
                className="text-lg sm:text-xl md:text-2xl font-bold 
              text-gray-900 dark:text-white"
              >
                Decode Secret Message
              </h1>
            </div>
          </div>

          <ThemeToggle />
        </div>
      </nav>

      {/* Main */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur 
        rounded-3xl shadow-md border border-gray-200 dark:border-gray-800 
        p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8">
            {/* Upload */}
            <div>
              <label
                className="block text-base sm:text-lg font-semibold 
              text-gray-900 dark:text-white mb-4"
              >
                Upload Encoded Image
              </label>

              <div
                className="border-2 border-dashed 
              border-gray-300 dark:border-gray-700 
              rounded-3xl p-6 sm:p-10 text-center 
              bg-white/70 dark:bg-gray-950/40 hover:border-emerald-400 transition"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="decode-upload"
                />

                <label
                  htmlFor="decode-upload"
                  className="cursor-pointer block"
                >
                  <Upload
                    size={50}
                    className="mx-auto mb-4 text-gray-500 dark:text-gray-400"
                  />

                  <p
                    className="font-medium text-gray-900 dark:text-white 
                    text-sm sm:text-lg break-words"
                  >
                    {image ? image.name : "Choose encoded PNG image"}
                  </p>
                </label>
              </div>
            </div>

            {/* Key */}
            <div>
              <label
                className="block text-base sm:text-lg font-semibold 
              text-gray-900 dark:text-white mb-3"
              >
                Enter Encryption Key
              </label>

              <label
                className="block text-base sm:text-lg font-semibold 
                text-red-500 dark:text-red-500 mb-3"
              >
                paste key used for encrypt the msg in pick
              </label>

              <input
                type="text"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-700 
                rounded-2xl px-4 sm:px-6 py-4 sm:py-5 
                bg-white dark:bg-gray-950 
                text-gray-900 dark:text-gray-200 
                focus:ring-2 focus:ring-emerald-500 outline-none"
                placeholder="Enter the secret key you received"
              />
            </div>

            {/* Button */}
            <button
              onClick={handleDecode}
              disabled={isDecoding || !image || !inputKey}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 
              text-white py-4 sm:py-5 rounded-2xl font-semibold 
              disabled:opacity-60 transition"
            >
              {isDecoding ? "Decoding..." : "🔓 Decode Message"}
            </button>

            {/* Result */}
            {decodedMessage && (
              <div
                className="mt-6 sm:mt-10 p-6 sm:p-8 
              bg-white dark:bg-gray-900 
              rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-sm"
              >
                <h3
                  className="font-semibold text-lg sm:text-xl mb-4 flex items-center gap-2 
                text-gray-900 dark:text-white"
                >
                  <Eye className="text-emerald-600" />
                  Decoded Secret Message
                </h3>

                <div
                  className="bg-gray-50 dark:bg-gray-950 p-4 sm:p-6 rounded-xl 
                border text-gray-900 dark:text-gray-200 text-base sm:text-lg leading-relaxed break-words"
                >
                  {decodedMessage}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}