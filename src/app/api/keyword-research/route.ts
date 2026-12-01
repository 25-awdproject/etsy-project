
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

  const keywords = searchParams.get("keywords")?.trim();

  if (!keywords) {
    return NextResponse.json(
      { error: "Please enter a keyword to research." },
      { status: 400 }
    );
  }

  const limit = Math.min(
    Math.max(Number(searchParams.get("limit")) || 20, 1),
    100
  );

  const offset = Math.max(
    Number(searchParams.get("offset")) || 0,
    0
  );

  // Build Etsy search parameters.
  const params = new URLSearchParams();

  params.set("keywords", keywords);
  params.set("limit", String(limit));
  params.set("offset", String(offset));

  // Supported sorting options.
  const sortOn = searchParams.get("sort_on");
  const sortOrder = searchParams.get("sort_order");

  const allowedSortOptions = [
    "created",
    "price",
    "updated",
    "score",
  ];

  if (sortOn && allowedSortOptions.includes(sortOn)) {
    params.set("sort_on", sortOn);
  }

  if (sortOrder === "asc" || sortOrder === "desc") {
    params.set("sort_order", sortOrder);
  }

  // Optional numeric filters.
  const minPrice = searchParams.get("min_price");
  const maxPrice = searchParams.get("max_price");

  if (minPrice && Number.isFinite(Number(minPrice)) && Number(minPrice) >= 0) {
    params.set("min_price", minPrice);
  }

  if (maxPrice && Number.isFinite(Number(maxPrice)) && Number(maxPrice) >= 0) {
    params.set("max_price", maxPrice);
  }

  // Optional category filter.
  const taxonomyId = searchParams.get("taxonomy_id");

  if (taxonomyId && /^\d+$/.test(taxonomyId)) {
    params.set("taxonomy_id", taxonomyId);
  }

  // Optional location and country filters.
  const shopLocation = searchParams.get("shop_location")?.trim();
  const buyerCountry = searchParams.get("buyer_country")?.trim();

  if (shopLocation) {
    params.set("shop_location", shopLocation);
  }

  if (buyerCountry) {
    params.set("buyer_country", buyerCountry);
  }

  // Optional boolean filters.
  const booleanFilters = [
    "has_variations",
    "is_customizable",
    "is_personalizable",
    "is_supply",
    "is_digital",
  ] as const;

  for (const filter of booleanFilters) {
    const value = searchParams.get(filter);

    if (value === "true" || value === "false") {
      params.set(filter, value);
    }
  }

  try {
    const response = await fetch(
      `https://api.etsy.com/v3/application/listings/active?${params.toString()}`,
      {
        headers: {
          "x-api-key": `${apiKey}:${sharedSecret}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Etsy keyword research failed:",
        response.status,
        data
      );

      return NextResponse.json(
        {
          error:
            data?.error ||
            "Etsy keyword research request failed.",
          status: response.status,
        },
        { status: response.status }
      );
    }

    // Return Etsy's original response without inventing metrics.
    return NextResponse.json(data);
  } catch (error) {
    console.error("Etsy connection error:", error);

    return NextResponse.json(
      { error: "Could not connect to Etsy." },
      { status: 502 }
    );
  }
}
