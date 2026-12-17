
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import connectMongoDB from "@/src/lib/mongodb";
import Report from "@/src/models/Report";

function getUserId(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;

  if (!token) throw new Error("Unauthorized");

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT configuration is missing.");

  const decoded = jwt.verify(token, secret) as { userId: string };

  if (!decoded.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
    throw new Error("Invalid user.");
  }

  return decoded.userId;
}

function handleError(error: unknown) {
  if (
    error instanceof jwt.JsonWebTokenError ||
    (error instanceof Error && error.message === "Unauthorized")
  ) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Please log in again." },
      { status: 401 }
    );
  }

  console.error("Reports API error:", error);

  return NextResponse.json(
    { success: false, message: "Something went wrong." },
    { status: 500 }
  );
}

// GET: Retrieve all reports
export async function GET(request: Request) {
  try {
    const userId = getUserId(request);

    await connectMongoDB();

    const reports = await Report.find({ userId }).sort({
      createdAt: -1,
    });

    return NextResponse.json({
      success: true,
      reports,
    });
  } catch (error) {
    return handleError(error);
  }
}

// POST: Create a report
export async function POST(request: Request) {
  try {
    const userId = getUserId(request);

    const { title, reportType, description, findings } =
      await request.json();

    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a report title." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "Shop Analysis",
      "Keyword Research",
      "Product Research",
    ];

    if (!allowedTypes.includes(reportType)) {
      return NextResponse.json(
        { success: false, message: "Invalid report type." },
        { status: 400 }
      );
    }

    if (
      (description !== undefined && typeof description !== "string") ||
      (findings !== undefined && typeof findings !== "string")
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid report details." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const report = await Report.create({
      userId,
      title: title.trim(),
      reportType,
      description: description?.trim() || "",
      findings: findings?.trim() || "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Report created successfully.",
        report,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}

// PUT: Update a report
export async function PUT(request: Request) {
  try {
    const userId = getUserId(request);

    const { id, title, reportType, description, findings } =
      await request.json();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid report ID." },
        { status: 400 }
      );
    }

    if (typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { success: false, message: "Please enter a report title." },
        { status: 400 }
      );
    }

    const allowedTypes = [
      "Shop Analysis",
      "Keyword Research",
      "Product Research",
    ];

    if (!allowedTypes.includes(reportType)) {
      return NextResponse.json(
        { success: false, message: "Invalid report type." },
        { status: 400 }
      );
    }

    if (
      (description !== undefined && typeof description !== "string") ||
      (findings !== undefined && typeof findings !== "string")
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid report details." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const report = await Report.findOneAndUpdate(
      { _id: id, userId },
      {
        $set: {
          title: title.trim(),
          reportType,
          description: description?.trim() || "",
          findings: findings?.trim() || "",
        },
      },
      { new: true, runValidators: true }
    );

    if (!report) {
      return NextResponse.json(
        { success: false, message: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Report updated successfully.",
      report,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE: Delete a report
export async function DELETE(request: Request) {
  try {
    const userId = getUserId(request);

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid report ID." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const report = await Report.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!report) {
      return NextResponse.json(
        { success: false, message: "Report not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Report deleted successfully.",
    });
  } catch (error) {
    return handleError(error);
  }
}
