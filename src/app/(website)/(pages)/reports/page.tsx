
"use client";

import { useEffect, useState } from "react";
import PageHeader from "../../component/layout/PageHeader/page";

type Report = {
  _id: string;
  title: string;
  reportType: string;
  description: string;
  findings: string;
  createdAt: string;
};

const reportTypes = [
  "Shop Analysis",
  "Keyword Research",
  "Product Research",
];

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [title, setTitle] = useState("");
  const [reportType, setReportType] = useState("Shop Analysis");
  const [description, setDescription] = useState("");
  const [findings, setFindings] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // 1. Load reports
  async function loadReports() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in to view reports.");
      }

      const response = await fetch("/api/reports", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load reports.");
      }

      setReports(data.reports || []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  // 2. Clear form
  function resetForm() {
    setTitle("");
    setReportType("Shop Analysis");
    setDescription("");
    setFindings("");
    setEditingId(null);
  }

  // 3. Create or update report
  async function saveReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch("/api/reports", {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          title,
          reportType,
          description,
          findings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save report.");
      }

      setMessage(
        editingId
          ? "Report updated successfully."
          : "Report created successfully."
      );

      resetForm();
      await loadReports();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // 4. Select report for editing
  function editReport(report: Report) {
    setEditingId(report._id);
    setTitle(report.title);
    setReportType(report.reportType);
    setDescription(report.description);
    setFindings(report.findings);
    setError("");
    setMessage("");
  }

  // 5. Delete report
  async function deleteReport(id: string) {
    if (saving) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(`/api/reports?id=${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete report.");
      }

      if (editingId === id) {
        resetForm();
      }

      setMessage("Report deleted successfully.");
      await loadReports();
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
        title="Reports"
        description="Create, manage, and organize your Etsy research reports."
      />

      {/* Report Form */}
      <section className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <h2 className="mb-5 text-lg font-semibold">
          {editingId ? "Update Report" : "Create New Report"}
        </h2>

        <form onSubmit={saveReport} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Report Title
            </label>

            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter report title"
              required
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Report Type
            </label>

            <select
              value={reportType}
              onChange={(event) => setReportType(event.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-orange-400"
            >
              {reportTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter a short description"
              rows={2}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-orange-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Research Findings / Notes
            </label>

            <textarea
              value={findings}
              onChange={(event) => setFindings(event.target.value)}
              placeholder="Write your research findings here..."
              rows={4}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {saving
                ? "Please wait..."
                : editingId
                  ? "Update Report"
                  : "Create Report"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-700 px-6 py-3 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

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

      {/* Reports Table */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Saved Reports ({reports.length})
          </h2>

          <button
            type="button"
            onClick={loadReports}
            className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 text-gray-400">
            Loading reports...
          </p>
        ) : reports.length === 0 ? (
          <p className="rounded-xl border border-gray-800 bg-gray-900 p-5 text-gray-400">
            No reports created yet. Use the form above to create your first report.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-800">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Report Type</th>
                  <th className="px-5 py-4">Date Created</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800 bg-gray-900">
                {reports.map((report, index) => (
                  <tr key={report._id}>
                    <td className="px-5 py-4 text-gray-400">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-white">
                      {report.title}
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {report.reportType}
                    </td>

                    <td className="px-5 py-4 text-gray-400">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => editReport(report)}
                          className="rounded-lg border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:border-orange-400 hover:text-orange-400"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => deleteReport(report._id)}
                          className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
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
      </section>
    </div>
  );
}
