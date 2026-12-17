
"use client";

import { useEffect, useState } from "react";
import PageHeader from "../../component/layout/PageHeader/page";

type SavedShop = {
  _id: string;
  shop_id: number;
  shop_name: string;
  title?: string;
  currency_code?: string;
  listing_active_count?: number;
};

export default function SavedShopsPage() {
  const [savedShops, setSavedShops] = useState<SavedShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingShop, setEditingShop] = useState<SavedShop | null>(null);
  const [error, setError] = useState("");

  async function fetchShops() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("/api/saved-shops", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load saved shops.");
      }

      setSavedShops(data.shops);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchShops();
  }, []);

  async function deleteShop(shopId: number) {
    if (!window.confirm("Are you sure you want to delete this shop?")) {
      return;
    }

    try {
      const response = await fetch(
        `/api/saved-shops?shop_id=${shopId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete shop.");
      }

      setSavedShops((previous) =>
        previous.filter((shop) => shop.shop_id !== shopId)
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  async function updateShop(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingShop) return;

    try {
      const response = await fetch("/api/saved-shops", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(editingShop),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update shop.");
      }

      setSavedShops((previous) =>
        previous.map((shop) =>
          shop._id === editingShop._id ? data.shop : shop
        )
      );

      setEditingShop(null);
      alert("Shop updated successfully!");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed.");
    }
  }

  return (
    <div>
      <PageHeader
        title="Saved Shops"
        description="View and manage Etsy shops saved from your search results."
      />

      <p className="mb-5 text-sm text-gray-400">
        {savedShops.length} saved{" "}
        {savedShops.length === 1 ? "shop" : "shops"}
      </p>

      {loading ? (
        <p className="text-gray-400">Loading saved shops...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : savedShops.length === 0 ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">No saved shops yet</h2>
          <p className="mt-2 text-sm text-gray-400">
            Save a shop from Shop Analyzer to see it here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-800 bg-gray-950 text-gray-300">
              <tr>
                <th className="p-4">Shop ID</th>
                <th className="p-4">Shop Name</th>
                <th className="p-4">Title</th>
                <th className="p-4">Active Listings</th>
                <th className="p-4">Currency</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {savedShops.map((shop) => (
                <tr key={shop._id} className="border-b border-gray-800 text-gray-300">
                  <td className="p-4">{shop.shop_id}</td>
                  <td className="p-4 font-medium text-white">{shop.shop_name}</td>
                  <td className="p-4">{shop.title || "—"}</td>
                  <td className="p-4">
                    {shop.listing_active_count?.toLocaleString() ?? "—"}
                  </td>
                  <td className="p-4">{shop.currency_code || "—"}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingShop({ ...shop })}
                        className="rounded-lg bg-orange-500 px-3 py-2 font-medium text-white hover:bg-orange-600"
                      >
                        Update
                      </button>

                      <button
                        onClick={() => deleteShop(shop.shop_id)}
                        className="rounded-lg border border-red-500/40 px-3 py-2 text-red-400 hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={updateShop}
            className="w-full max-w-lg space-y-4 rounded-xl border border-gray-700 bg-gray-900 p-6"
          >
            <h2 className="text-xl font-bold text-white">
              Update Saved Shop
            </h2>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Shop Name
              </label>
              <input
                required
                value={editingShop.shop_name}
                onChange={(e) =>
                  setEditingShop({ ...editingShop, shop_name: e.target.value })
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Shop Title
              </label>
              <input
                value={editingShop.title || ""}
                onChange={(e) =>
                  setEditingShop({ ...editingShop, title: e.target.value })
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Currency
              </label>
              <input
                value={editingShop.currency_code || ""}
                onChange={(e) =>
                  setEditingShop({ ...editingShop, currency_code: e.target.value })
                }
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingShop(null)}
                className="rounded-lg border border-gray-700 px-4 py-2 text-gray-300"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
