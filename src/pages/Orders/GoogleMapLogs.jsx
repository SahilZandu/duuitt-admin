import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };
  return new Date(dateString).toLocaleString(undefined, options);
};

const GoogleMapLogs = () => {
  const { orderId } = useParams();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchLogs();
  }, [orderId]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        "Get",
        `/orders/direction-googlemap-logs-fetch/${orderId}`
      );

      if (res.data.status === "success") {
        const logsArray = Array.isArray(res.data.data) ? res.data.data : [];
        setLogs(logsArray);
      } else {
        toast.error(res.data.message || "Failed to fetch logs");
        setLogs([]);
      }
    } catch (err) {
      setError(err.message || "Failed to fetch Google Maps logs");
      toast.error(err.message || "Failed to fetch logs");
    } finally {
      setLoading(false);
    }
  };

  // Filter logs based on search
  const filteredLogs = logs.filter((log) => {
    const searchLower = search.toLowerCase().trim();

    if (!searchLower) return true;

    return (
      log._id?.toLowerCase().includes(searchLower) ||
      log.orderId?.toLowerCase().includes(searchLower) ||
      log.type?.toLowerCase().includes(searchLower) ||
      log.apiName?.toLowerCase().includes(searchLower)
    );
  });

  // Pagination
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  // Calculate total API hits
  const totalApiHits = logs.length;

  if (loading)
    return <p className="text-center mt-10 text-lg">Loading logs...</p>;

  if (error)
    return <p className="text-center mt-10 text-red-500">Error: {error}</p>;

  return (
    <div className="p-6 font-sans bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-gray-800">
              Google Maps Distance Matrix API Logs
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Order ID: <span className="font-medium">{orderId}</span>
            </p>
          </div>
          <div className="bg-blue-100 border border-blue-300 rounded-lg px-4 py-3">
            <p className="text-sm text-blue-800 font-medium">
              Total API Hits: <span className="text-2xl font-bold">{totalApiHits}</span>
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
          <input
            type="text"
            placeholder="🔍 Search by Log ID, Order ID, Type, API Name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-300 rounded-lg p-3 w-full focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          {search && (
            <div className="mt-2 text-sm text-gray-600">
              Showing {filteredLogs.length} of {totalApiHits} logs
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow-lg border border-gray-200">
        <table className="min-w-full text-sm">
          <thead className="bg-blue-600 text-white sticky top-0">
            <tr>
              {[
                "#",
                "Log ID",
                "Order ID",
                "Type",
                "API Name",
                "Created At",
                "Updated At",
              ].map((title) => (
                <th key={title} className="py-3 px-4 text-left font-medium">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentLogs.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-10 text-gray-500">
                  {search
                    ? "No matching logs found."
                    : "No API logs found for this order."}
                </td>
              </tr>
            ) : (
              currentLogs.map((log, idx) => (
                <tr
                  key={log._id || idx}
                  className={`border-b ${
                    idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-blue-50 transition`}
                >
                  <td className="py-3 px-4 text-gray-700 font-medium">
                    {indexOfFirst + idx + 1}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-gray-600">
                    {log._id || "-"}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-gray-700">
                    {log.orderId || "-"}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 text-xs rounded-full font-medium bg-purple-100 text-purple-700 border border-purple-300 capitalize">
                      {log.type || "-"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 text-xs rounded-full font-medium bg-indigo-100 text-indigo-700 border border-indigo-300 capitalize">
                      {log.apiName || "-"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatDate(log.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatDate(log.updatedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <p className="text-sm text-gray-600">
            Showing {indexOfFirst + 1} to{" "}
            {Math.min(indexOfLast, filteredLogs.length)} of {filteredLogs.length} logs
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                  : "bg-white text-blue-600 border-blue-500 hover:bg-blue-50"
              }`}
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm font-medium text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                  : "bg-white text-blue-600 border-blue-500 hover:bg-blue-50"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="mt-6">
        <a
          href="/orders/overall-orders"
          className="inline-block bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200"
        >
          ← Back to Orders
        </a>
      </div>
    </div>
  );
};

export default GoogleMapLogs;
