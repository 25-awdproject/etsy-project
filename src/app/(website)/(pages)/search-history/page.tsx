
"use client";

import { useEffect, useState } from "react";
import PageHeader from "../../component/layout/PageHeader/page";

type SearchRecord = {
  _id: string;
  shopName: string;
  createdAt: string;
};

export default function SearchHistoryPage() {
  const [history, setHistory] = useState<SearchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchHistory() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view search history.");
      }

      const response = await fetch("/api/search-history", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load search history.");
      }

      setHistory(data.history || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  function startEditing(record: SearchRecord) {
    setEditingId(record._id);
    setEditingName(record.shopName);
  }

  async function updateHistory(id: string) {
    if (!editingName.trim()) {
      setError("Shop name cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch("/api/search-history", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id,
          shopName: editingName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update search.");
      }

      setHistory((previous) =>
        previous.map((record) =>
          record._id === id ? data.history : record
        )
      );

      setEditingId(null);
      setEditingName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update search.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteHistory(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this search?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `/api/search-history?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete search.");
      }

      setHistory((previous) =>
        previous.filter((record) => record._id !== id)
      );

      if (editingId === id) {
        setEditingId(null);
        setEditingName("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete search.");
    }
  }

  return (
    <div>
      <PageHeader
        title="Search History"
        description="Review and manage your previous Etsy shop searches."
      />

      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-gray-400">
          {history.length} recent searches
        </p>

        <button
          type="button"
          onClick={fetchHistory}
          disabled={loading}
          className="rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-5 rounded-lg border border-red-800 bg-red-950 p-4 text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 text-gray-400">
          Loading search history...
        </div>
      ) : history.length === 0 ? (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">No searches yet</h2>
          <p className="mt-2 text-sm text-gray-400">
            Search for a shop on the Shop Analyzer page to build your history.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-gray-900">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="border-b border-gray-800 bg-gray-950 text-gray-400">
              <tr>
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Shop Name</th>
                <th className="px-5 py-4">Search Date</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800">
              {history.map((record, index) => (
                <tr key={record._id} className="hover:bg-gray-800/50">
                  <td className="px-5 py-4 text-gray-400">
                    {index + 1}
                  </td>

                  <td className="px-5 py-4">
                    {editingId === record._id ? (
                      <input
                        value={editingName}
                        onChange={(event) =>
                          setEditingName(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 outline-none focus:border-orange-400"
                      />
                    ) : (
                      <span className="font-medium text-white">
                        {record.shopName}
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-gray-400">
                    {new Date(record.createdAt).toLocaleString()}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {editingId === record._id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => updateHistory(record._id)}
                            disabled={saving}
                            className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditingName("");
                            }}
                            className="rounded-lg border border-gray-700 px-3 py-2 text-xs hover:bg-gray-800"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditing(record)}
                            className="rounded-lg border border-gray-700 px-3 py-2 text-xs font-semibold text-orange-400 hover:bg-gray-800"
                          >
                            Update
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteHistory(record._id)}
                            className="rounded-lg border border-red-900 px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-950"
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
    </div>
  );
}
