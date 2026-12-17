
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import connectMongoDB from "@/src/lib/mongodb";
import FavoriteKeyword from "@/src/models/FavoriteKeyword";

function getUserId(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) {
    throw new Error("Unauthorized");
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT configuration is missing.");
  }

  const decoded = jwt.verify(token, secret) as {
    userId: string;
  };

  if (!decoded.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
    throw new Error("Invalid user.");
  }

  return decoded.userId;
}

function handleError(error: unknown) {
  if (error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError ||
      (error instanceof Error && error.message === "Unauthorized")) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Please log in again." },
      { status: 401 }
    );
  }

  console.error("Favorite Keywords API error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong." },
    { status: 500 }
  );
}

// GET: Retrieve the logged-in user's favorite keywords.
export async function GET(request: Request) {
  try {
    const userId = getUserId(request);

    await connectMongoDB();

    const keywords = await FavoriteKeyword.find({ userId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      keywords,
    });
  } catch (error) {
    return handleError(error);
  }
}

// POST: Add a favorite keyword.
export async function POST(request: Request) {
  try {
    const userId = getUserId(request);
    const { keyword } = await request.json();

    if (typeof keyword !== "string" || !keyword.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid keyword." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const favorite = await FavoriteKeyword.create({
      userId,
      keyword: keyword.trim(),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Keyword added to favorites.",
        favorite,
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "This keyword is already in your favorites." },
        { status: 409 }
      );
    }

    return handleError(error);
  }
}

// PUT: Update a selected favorite keyword.
export async function PUT(request: Request) {
  try {
    const userId = getUserId(request);
    const { id, keyword } = await request.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid favorite keyword ID." },
        { status: 400 }
      );
    }

    if (typeof keyword !== "string" || !keyword.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid keyword." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const favorite = await FavoriteKeyword.findOneAndUpdate(
      { _id: id, userId },
      { $set: { keyword: keyword.trim() } },
      { new: true, runValidators: true }
    );

    if (!favorite) {
      return NextResponse.json(
        { success: false, message: "Favorite keyword not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Favorite keyword updated.",
      favorite,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE: Delete a selected favorite keyword.
export async function DELETE(request: Request) {
  try {
    const userId = getUserId(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid favorite keyword ID." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const favorite = await FavoriteKeyword.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!favorite) {
      return NextResponse.json(
        { success: false, message: "Favorite keyword not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Favorite keyword deleted.",
    });
  } catch (error) {
    return handleError(error);
  }
}
