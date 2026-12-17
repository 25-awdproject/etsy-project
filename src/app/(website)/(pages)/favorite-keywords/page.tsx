
"use client";

import { useEffect, useState } from "react";
import PageHeader from "../../component/layout/PageHeader/page";

type FavoriteKeyword = {
  _id: string;
  keyword: string;
  createdAt: string;
};

export default function FavoriteKeywordsPage() {
  const [favorites, setFavorites] = useState<FavoriteKeyword[]>([]);
  const [keyword, setKeyword] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingKeyword, setEditingKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // 1. Load favorite keywords from MongoDB
  async function loadFavorites() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view your favorite keywords.");
      }

      const response = await fetch("/api/favorite-keywords", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load favorite keywords.");
      }

      setFavorites(data.keywords || []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFavorites();
  }, []);

  // 2. Add a new favorite keyword
  async function addFavorite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = keyword.trim();

    if (!value || saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch("/api/favorite-keywords", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ keyword: value }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add keyword.");
      }

      setKeyword("");
      setMessage("Keyword added successfully.");
      await loadFavorites();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // 3. Update an existing favorite keyword
  async function updateFavorite(id: string) {
    const value = editingKeyword.trim();

    if (!value || saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch("/api/favorite-keywords", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id,
          keyword: value,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update keyword.");
      }

      setEditingId(null);
      setEditingKeyword("");
      setMessage("Keyword updated successfully.");
      await loadFavorites();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // 4. Delete a favorite keyword
  async function deleteFavorite(id: string) {
    if (saving) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this favorite keyword?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `/api/favorite-keywords?id=${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete keyword.");
      }

      setMessage("Keyword deleted successfully.");
      await loadFavorites();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Favorite Keywords"
        description="Manage your favorite Etsy research keywords in one place."
      />

      {/* Add Keyword Form */}
      <form
        onSubmit={addFavorite}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Enter a keyword..."
          required
          className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-orange-400"
        />

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
        >
          {saving ? "Please wait..." : "Add Keyword"}
        </button>
      </form>

      {/* Messages */}
      {error && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-4 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
          {message}
        </p>
      )}

      {/* Favorites Table */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Your Favorite Keywords ({favorites.length})
          </h2>

          <button
            type="button"
            onClick={loadFavorites}
            className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 transition hover:bg-gray-800"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 text-gray-400">
            Loading favorite keywords...
          </p>
        ) : favorites.length === 0 ? (
          <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 text-gray-400">
            No favorite keywords yet. Add one above or save a keyword from Keyword Research.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-800">
            <table className="w-full min-w-162.5 text-left text-sm">
              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Keyword</th>
                  <th className="px-5 py-4">Date Added</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800 bg-gray-900">
                {favorites.map((favorite, index) => (
                  <tr key={favorite._id}>
                    <td className="px-5 py-4 text-gray-400">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-white">
                      {editingId === favorite._id ? (
                        <input
                          value={editingKeyword}
                          onChange={(event) =>
                            setEditingKeyword(event.target.value)
                          }
                          className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-white outline-none focus:border-orange-400"
                        />
                      ) : (
                        favorite.keyword
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-400">
                      {new Date(favorite.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        {editingId === favorite._id ? (
                          <>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => updateFavorite(favorite._id)}
                              className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                            >
                              Save
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditingKeyword("");
                              }}
                              className="rounded-lg border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:bg-gray-800"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(favorite._id);
                                setEditingKeyword(favorite.keyword);
                                setError("");
                                setMessage("");
                              }}
                              className="rounded-lg border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:border-orange-400 hover:text-orange-400"
                            >
                              Update
                            </button>

                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => deleteFavorite(favorite._id)}
                              className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
