
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const apiKey = process.env.ETSY_API_KEY;
  const sharedSecret = process.env.ETSY_SHARED_SECRET;

  if (!apiKey || !sharedSecret) {
    return NextResponse.json(
      { error: "Etsy API credentials are missing." },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const listingId = searchParams.get("listing_id");

  if (!listingId || !/^\d+$/.test(listingId)) {
    return NextResponse.json(
      { error: "A valid listing ID is required." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://openapi.etsy.com/v3/application/listings/${listingId}`,
      {
        headers: {
          "x-api-key": `${apiKey}:${sharedSecret}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, {
        status: response.status,
      });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Could not connect to Etsy." },
      { status: 502 }
    );
  }
}
