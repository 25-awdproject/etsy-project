
"use client";

import { useEffect, useState } from "react";

type EtsyPrice = {
  amount: number;
  divisor: number;
  currency_code: string;
};

type EtsyListing = {
  listing_id: number;
  title: string;
  description?: string;
  url?: string;
  state?: string;
  tags?: string[];
  views?: number;
  num_favorers?: number;
  quantity?: number;
  creation_timestamp?: number;
  created_timestamp?: number;
  last_modified_timestamp?: number;
  updated_timestamp?: number;
  taxonomy_id?: number;
  listing_type?: string;
  price?: EtsyPrice;
};

type EtsyResponse = {
  count?: number;
  results?: EtsyListing[];
  error?: string;
};

type FavoriteKeywordRecord = {
  _id: string;
  keyword: string;
};

export default function KeywordResearchPage() {
  const [keyword, setKeyword] = useState("");
  const [searchedKeyword, setSearchedKeyword] = useState("");
  const [listings, setListings] = useState<EtsyListing[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
    const [favoriteKeywords, setFavoriteKeywords] = useState<
    FavoriteKeywordRecord[]
  >([]);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Etsy-supported search filters
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [taxonomyId, setTaxonomyId] = useState("");
  const [shopLocation, setShopLocation] = useState("");
  const [buyerCountry, setBuyerCountry] = useState("");
  const [sortOn, setSortOn] = useState("score");
  const [sortOrder, setSortOrder] = useState("desc");

  const limit = 20;
    useEffect(() => {
    async function loadFavoriteKeywords() {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await fetch("/api/favorite-keywords", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (response.ok) {
          setFavoriteKeywords(data.keywords || []);
        }
      } catch (error) {
        console.error("Failed to load favorite keywords:", error);
      }
    }

    loadFavoriteKeywords();
  }, []);

  async function searchKeyword(nextOffset = 0) {
    const term = keyword.trim();

    if (!term) {
      setError("Please enter a keyword to research.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        keywords: term,
        limit: String(limit),
        offset: String(nextOffset),
        sort_on: sortOn,
        sort_order: sortOrder,
      });

      if (minPrice.trim()) {
        params.set("min_price", minPrice.trim());
      }

      if (maxPrice.trim()) {
        params.set("max_price", maxPrice.trim());
      }

      if (taxonomyId.trim()) {
        params.set("taxonomy_id", taxonomyId.trim());
      }

      if (shopLocation.trim()) {
        params.set("shop_location", shopLocation.trim());
      }

      if (buyerCountry.trim()) {
        params.set("buyer_country", buyerCountry.trim().toUpperCase());
      }

      const response = await fetch(
        `/api/keyword-research?${params.toString()}`
      );

      const data: EtsyResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Keyword research failed."
        );
      }

      setListings(data.results ?? []);
      setTotal(data.count ?? 0);
      setOffset(nextOffset);
      setSearchedKeyword(term);
      setHasSearched(true);
    } catch (err) {
      setListings([]);
      setTotal(0);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }
      async function toggleFavoriteKeyword() {
    const term = searchedKeyword.trim();
    if (!term || favoriteLoading) return;

    try {
      setFavoriteLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in to save favorite keywords.");
      }

      const existingFavorite = favoriteKeywords.find(
        (item) => item.keyword.toLowerCase() === term.toLowerCase()
      );

      const response = existingFavorite
        ? await fetch(`/api/favorite-keywords?id=${existingFavorite._id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          })
        : await fetch("/api/favorite-keywords", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ keyword: term }),
          });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Favorite operation failed.");
      }

      if (existingFavorite) {
        setFavoriteKeywords((previous) =>
          previous.filter((item) => item._id !== existingFavorite._id)
        );
      } else {
        setFavoriteKeywords((previous) => [...previous, data.favorite]);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setFavoriteLoading(false);
    }
  }
  // Actual tags from the listings returned by Etsy.
  const relatedTags = Array.from(
    new Set(
      listings.flatMap((listing) => listing.tags ?? [])
    )
  );


  const formatPrice = (price: {
    amount: number;
    divisor: number;
    currency_code: string;
  }) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: price.currency_code,
    }).format(price.amount / price.divisor);
  };


  function formatDate(timestamp?: number) {
    if (!timestamp) {
      return "Not returned";
    }

    return new Date(timestamp * 1000).toLocaleDateString();
  }

  return (
    <div className="space-y-8 text-white">
      {/* Heading */}
      <header>
        <p className="text-sm font-bold tracking-widest text-orange-500">
          ETSY SELLER TOOLS
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Keyword Research
        </h1>

        <p className="mt-3 text-gray-400">
          Explore Etsy search results, listing performance,
          prices, tags, and categories using real API data.
        </p>
      </header>

      {/* Keyword search */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void searchKeyword(0);
        }}
        className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row"
      >
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Enter a keyword, e.g. silver necklace"
          className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-orange-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
        >
          {loading ? "Searching..." : "Research Keyword"}
        </button>
      </form>

      {/* Filters */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="text-lg font-semibold">
            Etsy Search Filters
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            These filters are passed to Etsy's listing search endpoint.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Minimum price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="Minimum"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Maximum price
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Maximum"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Etsy taxonomy ID
            </label>
            <input
              type="number"
              min="1"
              value={taxonomyId}
              onChange={(event) => setTaxonomyId(event.target.value)}
              placeholder="Category ID"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Shop location
            </label>
            <input
              value={shopLocation}
              onChange={(event) => setShopLocation(event.target.value)}
              placeholder="e.g. United States"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Buyer country (2-letter code)
            </label>
            <input
              maxLength={2}
              value={buyerCountry}
              onChange={(event) => setBuyerCountry(event.target.value)}
              placeholder="e.g. US"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 uppercase outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Sort results
            </label>
            <select
              value={sortOn}
              onChange={(event) => setSortOn(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            >
              <option value="score">Relevance</option>
              <option value="created">Creation date</option>
              <option value="price">Price</option>
              <option value="updated">Last updated</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Sort order
            </label>
            <select
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 outline-none focus:border-orange-500"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || !keyword.trim()}
          onClick={() => void searchKeyword(0)}
          className="rounded-xl border border-orange-500 px-5 py-3 font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-white disabled:opacity-40"
        >
          Apply Filters
        </button>
      </section>

      {/* Errors */}
      {error && (
        <div className="rounded-xl border border-red-900 bg-red-950/40 p-4 text-red-300">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <p className="text-sm text-gray-400">
          Fetching real Etsy data...
        </p>
      )}

      {/* Results */}
      {hasSearched && !loading && (
        <>
          {/* Keyword overview */}
          <section className="space-y-4">
            <div>
              <p className="text-sm text-gray-400">
                KEYWORD OVERVIEW
              </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
      <h2 className="text-2xl font-bold">
        {searchedKeyword}
      </h2>

      <button
        type="button"
        onClick={toggleFavoriteKeyword}
        disabled={favoriteLoading}
        className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold transition hover:border-orange-500 disabled:opacity-50"
      >
        {favoriteLoading
          ? "Please wait..."
          : favoriteKeywords.some(
                (item) =>
                  item.keyword.toLowerCase() ===
                  searchedKeyword.toLowerCase()
              )
            ? "★ Saved"
            : "☆ Add to Favorites"}
      </button>
    </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm text-gray-400">
                  Matching Active Listings
                </p>
                <p className="mt-3 text-3xl font-bold text-orange-400">
                  {total.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Total count reported by Etsy
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <p className="text-sm text-gray-400">
                  Listings Returned on This Page
                </p>
                <p className="mt-3 text-3xl font-bold">
                  {listings.length.toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Number of results in this API response
                </p>
              </div>
            </div>
          </section>

          {/* Listing-level data */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold">
                Listing-Level Data
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Values below belong to individual listings, not the keyword as a whole.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full min-w-262.5 text-left text-sm">
                <thead className="bg-slate-900 text-gray-400">
                  <tr>
                    <th className="p-4">Listing</th>
                    <th className="p-4">Views</th>
                    <th className="p-4">Favorites</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Created</th>
                    <th className="p-4">Category ID</th>
                  </tr>
                </thead>

                <tbody>
                  {listings.map((listing) => (
                    <tr
                      key={listing.listing_id}
                      className="border-t border-slate-800 hover:bg-slate-900/70"
                    >
                      <td className="max-w-[320px] p-4">
                        {listing.url ? (
                          <a
                            href={listing.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-orange-400 hover:text-orange-300"
                          >
                            {listing.title}
                          </a>
                        ) : (
                          <span>{listing.title}</span>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                          ID: {listing.listing_id}
                        </p>
                      </td>

                      <td className="p-4">
                        {listing.views?.toLocaleString() ?? "Not returned"}
                      </td>

                      <td className="p-4">
                        {listing.num_favorers?.toLocaleString() ?? "Not returned"}
                      </td>

                      <td className="p-4">
                        {listing.quantity?.toLocaleString() ?? "Not returned"}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {listing.price ? formatPrice(listing.price) : "Price not available"}
                      </td>

                      <td className="p-4 whitespace-nowrap">
                        {formatDate(
                          listing.creation_timestamp ??
                          listing.created_timestamp
                        )}
                      </td>

                      <td className="p-4">
                        {listing.taxonomy_id ?? "Not returned"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {listings.length === 0 && (
                <p className="p-6 text-center text-gray-400">
                  Etsy returned no listings for this search.
                </p>
              )}
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-400">
                Showing {listings.length} listings · Page{" "}
                {Math.floor(offset / limit) + 1}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={offset === 0 || loading}
                  onClick={() =>
                    void searchKeyword(Math.max(0, offset - limit))
                  }
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-orange-500 disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    offset + limit >= total ||
                    listings.length === 0 ||
                    loading
                  }
                  onClick={() => void searchKeyword(offset + limit)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-orange-500 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </section>

          {/* Actual Etsy tags */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-xl font-semibold">
              Related Etsy Tags
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Tags attached to the listings returned on this page.
            </p>

            {relatedTags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {relatedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setKeyword(tag);
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-gray-300 transition hover:border-orange-500 hover:text-orange-400"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">
                No tags were returned for these listings.
              </p>
            )}
          </section>

          <p className="text-xs leading-5 text-gray-500">
            Data is displayed from Etsy's API response. Listing
            views, favorites, prices, and quantities describe
            individual listings. No keyword search volume,
            difficulty score, or estimated analytics are generated.
          </p>
        </>
      )}
      
    </div>
  );
}
