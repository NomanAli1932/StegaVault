// app/api/history/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import History from "@/models/History";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const history = await History.find({ userId: session.user.id })
    .sort({ createdAt: -1 });

  return NextResponse.json(history);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, originalMessage, encryptedData, key, imageName } = await request.json();

    await connectDB();

    const record = await History.create({
      userId: session.user.id,
      type,
      originalMessage,
      encryptedData,
      key,
      imageName: imageName || "image.png",
    });

    return NextResponse.json({ success: true, record });
  } catch (error) {
    return NextResponse.json({ error: "Failed to save history" }, { status: 500 });
  }
}