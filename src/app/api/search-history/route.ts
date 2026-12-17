
import { NextResponse } from "next/server";
import connectMongoDB from "@/src/lib/mongodb";
import SearchHistory from "@/src/models/SearchHistory";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function getUserId(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.substring(7)
    : null;

  if (!token || !process.env.JWT_SECRET) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as {
      userId: string;
    };

    if (!mongoose.Types.ObjectId.isValid(decoded.userId)) {
      return null;
    }

    return decoded.userId;
  } catch {
    return null;
  }
}

// GET: Fetch search history
export async function GET(request: Request) {
  try {
    const userId = getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    await connectMongoDB();

    const history = await SearchHistory.find({ userId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({ success: true, history });
  } catch (error) {
    console.error("Fetch search history error:", error);

    return NextResponse.json(
      { message: "Failed to fetch search history." },
      { status: 500 }
    );
  }
}

// POST: Add a search record
export async function POST(request: Request) {
  try {
    const userId = getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const shopName =
      typeof body.shopName === "string" ? body.shopName.trim() : "";

    if (!shopName) {
      return NextResponse.json(
        { message: "Shop name is required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const history = await SearchHistory.create({
      userId,
      shopName,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Search added successfully.",
        history,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add search history error:", error);

    return NextResponse.json(
      { message: "Failed to add search history." },
      { status: 500 }
    );
  }
}

// PUT: Update a search record
export async function PUT(request: Request) {
  try {
    const userId = getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id } = body;
    const shopName =
      typeof body.shopName === "string" ? body.shopName.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Valid search ID is required." },
        { status: 400 }
      );
    }

    if (!shopName) {
      return NextResponse.json(
        { message: "Shop name is required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const history = await SearchHistory.findOneAndUpdate(
      { _id: id, userId },
      { $set: { shopName } },
      { new: true, runValidators: true }
    );

    if (!history) {
      return NextResponse.json(
        { message: "Search record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Search updated successfully.",
      history,
    });
  } catch (error) {
    console.error("Update search history error:", error);

    return NextResponse.json(
      { message: "Failed to update search history." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a search record
export async function DELETE(request: Request) {
  try {
    const userId = getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Valid search ID is required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const history = await SearchHistory.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!history) {
      return NextResponse.json(
        { message: "Search record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Search deleted successfully.",
    });
  } catch (error) {
    console.error("Delete search history error:", error);

    return NextResponse.json(
      { message: "Failed to delete search history." },
      { status: 500 }
    );
  }
}
