
"use client";

import { useEffect, useState } from "react";

type EtsyShop = {
  shop_id: number;
  shop_name: string;
  title?: string;
  announcement?: string;
  currency_code?: string;
  is_vacation?: boolean;
  listing_active_count?: number;
};

type EtsyResponse = {
  count: number;
  results: EtsyShop[];
};

type SavedShopResponse = {
  success?: boolean;
  shops?: { shop_id: number }[];
  message?: string;
};

export default function ShopAnalyzer() {
  const [shopName, setShopName] = useState("");
  const [shopData, setShopData] = useState<EtsyResponse | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [savedShopIds, setSavedShopIds] = useState<number[]>([]);
  const [savingShopIds, setSavingShopIds] = useState<number[]>([]);

  // Load saved shops from MongoDB
  useEffect(() => {
    async function loadSavedShops() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please log in to access saved shops.");
          return;
        }

        const response = await fetch("/api/saved-shops", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data: SavedShopResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load saved shops.");
        }

        setSavedShopIds(
          (data.shops || []).map((shop) => shop.shop_id)
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load saved shops."
        );
      }
    }

    loadSavedShops();
  }, []);

  // Save or remove a shop using MongoDB API
  async function toggleSavedShop(shop: EtsyShop) {
    const alreadySaved = savedShopIds.includes(shop.shop_id);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to save shops.");
      }

      setSavingShopIds((previous) => [...previous, shop.shop_id]);
      setError("");

      const response = alreadySaved
        ? await fetch(
          `/api/saved-shops?shop_id=${shop.shop_id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )
        : await fetch("/api/saved-shops", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            shop_id: shop.shop_id,
            shop_name: shop.shop_name,
            title: shop.title || "",
            currency_code: shop.currency_code || "",
            listing_active_count: shop.listing_active_count || 0,
          }),
        });

      const data: { message?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update saved shops.");
      }

      setSavedShopIds((previous) =>
        alreadySaved
          ? previous.filter((id) => id !== shop.shop_id)
          : [...previous, shop.shop_id]
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSavingShopIds((previous) =>
        previous.filter((id) => id !== shop.shop_id)
      );
    }
  }

  const shopsPerPage = 20;

  const totalPages = Math.ceil(
    (shopData?.count ?? 0) / shopsPerPage
  );

  async function fetchShops(name: string, page: number) {
    setLoading(true);
    setError("");

    try {
      const offset = (page - 1) * shopsPerPage;

      const response = await fetch(
        `/api/etsy-test?shop_name=${encodeURIComponent(name)}&limit=${shopsPerPage}&offset=${offset}`
      );

      const data: EtsyResponse | { error?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error : "Failed to fetch shops."
        );
      }

      setShopData(data as EtsyResponse);
      setCurrentPage(page);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }


  async function handleAnalyze(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!shopName.trim()) {
      setError("Please enter an Etsy shop name.");
      return;
    }

    const query = shopName.trim();
    let historyError = "";

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to save search history.");
      }

      const response = await fetch("/api/search-history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shopName: query,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save search history."
        );
      }
    } catch (err) {
      historyError =
        err instanceof Error
          ? err.message
          : "Failed to save search history.";
    }

    setShopData(null);
    await fetchShops(query, 1);

    if (historyError) {
      setError(historyError);
    }
  }


  return (
    <main className="min-h-screen bg-gray-950 px-5 py-14 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-orange-400">
            Etsy Seller Tools
          </p>

          <h1 className="text-4xl font-bold sm:text-5xl">
            Etsy Shop Analyzer
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-gray-400">
            Explore shop information and active listings using Etsy data.
          </p>

          <form
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
            onSubmit={handleAnalyze}
          >
            <input
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
              placeholder="Enter an Etsy shop name"
              className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 outline-none focus:border-orange-400"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-orange-500 px-6 py-3 font-semibold hover:bg-orange-600 disabled:opacity-60"
            >
              {loading ? "Searching..." : "Analyze Shop"}
            </button>
          </form>
        </header>

        {error && (
          <p className="mt-8 rounded-lg border border-red-800 bg-red-950 p-4 text-red-300">
            {error}
          </p>
        )}

        {shopData && (
          <section className="mt-10">
            <p className="mb-5 text-sm text-gray-400">
              {shopData.count.toLocaleString()} matching shops.
              {" "}Page {currentPage} of {Math.max(totalPages, 1)}.
              {" "}Showing {shopData.results.length} shops on this page.
            </p>

            {shopData.results.length === 0 ? (
              <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
                No shops found on this page.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {shopData.results.map((shop) => (
                  <div
                    key={shop.shop_id}
                    className="rounded-xl border border-gray-800 bg-gray-900 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-xl font-bold">
                        {shop.shop_name}
                      </h2>

                      <button
                        type="button"
                        onClick={() => toggleSavedShop(shop)}
                        disabled={savingShopIds.includes(shop.shop_id)}
                        aria-label={
                          savedShopIds.includes(shop.shop_id)
                            ? "Remove saved shop"
                            : "Save shop"
                        }
                        title={
                          savedShopIds.includes(shop.shop_id)
                            ? "Remove from saved shops"
                            : "Save shop"
                        }
                        className="shrink-0 rounded-lg border border-gray-700 p-2 text-orange-400 hover:bg-gray-800 disabled:opacity-50"
                      >
                        {savingShopIds.includes(shop.shop_id)
                          ? "..."
                          : savedShopIds.includes(shop.shop_id)
                            ? "★"
                            : "☆"}
                      </button>
                    </div>

                    <p className="mt-2 text-sm text-gray-300">
                      {shop.title || "No shop title provided"}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-gray-400">
                      <p>Shop ID: {shop.shop_id}</p>
                      <p>
                        Active listings:{" "}
                        {shop.listing_active_count?.toLocaleString() ?? "—"}
                      </p>
                      <p>Currency: {shop.currency_code || "—"}</p>
                      <p>
                        Status:{" "}
                        {shop.is_vacation
                          ? "On vacation"
                          : "Not on vacation"}
                      </p>
                    </div>

                    <a
                      href={`https://www.etsy.com/shop/${encodeURIComponent(shop.shop_name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-block font-semibold text-orange-400 hover:text-orange-300"
                    >
                      Visit shop on Etsy ↗
                    </a>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={() =>
                  fetchShops(shopName.trim(), currentPage - 1)
                }
                disabled={loading || currentPage <= 1}
                className="rounded-lg border border-gray-700 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-gray-400">
                Page {currentPage} of {Math.max(totalPages, 1)}
              </span>

              <button
                onClick={() =>
                  fetchShops(shopName.trim(), currentPage + 1)
                }
                disabled={loading || currentPage >= totalPages}
                className="rounded-lg bg-orange-500 px-5 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
