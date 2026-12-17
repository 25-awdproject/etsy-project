
import { NextResponse } from "next/server";
import connectMongoDB from "@/src/lib/mongodb";
import SavedShop from "@/src/models/SavedShop";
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

// GET: Fetch saved shops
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

    const shops = await SavedShop.find({ userId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({ success: true, shops });
  } catch (error) {
    console.error("Fetch saved shops error:", error);

    return NextResponse.json(
      { message: "Failed to fetch saved shops." },
      { status: 500 }
    );
  }
}

// POST: Save a new shop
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

    const shop_id = Number(body.shop_id);
    const shop_name =
      typeof body.shop_name === "string" ? body.shop_name.trim() : "";

    if (!Number.isSafeInteger(shop_id) || shop_id <= 0 || !shop_name) {
      return NextResponse.json(
        { message: "Valid shop ID and shop name are required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const shop = await SavedShop.create({
      userId,
      shop_id,
      shop_name,
      title: body.title || "",
      currency_code: body.currency_code || "",
      listing_active_count: Number(body.listing_active_count) || 0,
    });

    return NextResponse.json(
      { success: true, message: "Shop saved successfully.", shop },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof mongoose.Error ||
      (error as { code?: number })?.code === 11000
    ) {
      return NextResponse.json(
        { message: "This shop is already saved." },
        { status: 409 }
      );
    }

    console.error("Save shop error:", error);

    return NextResponse.json(
      { message: "Failed to save shop." },
      { status: 500 }
    );
  }
}

// PUT: Update a saved shop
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
    const shop_id = Number(body.shop_id);

    if (!Number.isSafeInteger(shop_id) || shop_id <= 0) {
      return NextResponse.json(
        { message: "A valid shop ID is required." },
        { status: 400 }
      );
    }

    const updates = {
      shop_name:
        typeof body.shop_name === "string" ? body.shop_name.trim() : "",
      title: typeof body.title === "string" ? body.title : "",
      currency_code:
        typeof body.currency_code === "string"
          ? body.currency_code
          : "",
    };

    if (!updates.shop_name) {
      return NextResponse.json(
        { message: "Shop name is required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const shop = await SavedShop.findOneAndUpdate(
      { userId, shop_id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!shop) {
      return NextResponse.json(
        { message: "Saved shop not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Shop updated successfully.",
      shop,
    });
  } catch (error) {
    console.error("Update shop error:", error);

    return NextResponse.json(
      { message: "Failed to update shop." },
      { status: 500 }
    );
  }
}

// DELETE: Remove a saved shop
export async function DELETE(request: Request) {
  try {
    const userId = getUserId(request);
    const { searchParams } = new URL(request.url);
    const shop_id = Number(searchParams.get("shop_id"));

    if (!userId) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (!Number.isSafeInteger(shop_id) || shop_id <= 0) {
      return NextResponse.json(
        { message: "A valid shop ID is required." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const shop = await SavedShop.findOneAndDelete({
      userId,
      shop_id,
    });

    if (!shop) {
      return NextResponse.json(
        { message: "Saved shop not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Shop deleted successfully.",
    });
  } catch (error) {
    console.error("Delete shop error:", error);

    return NextResponse.json(
      { message: "Failed to delete shop." },
      { status: 500 }
    );
  }
}
