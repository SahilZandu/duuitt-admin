import React, { useEffect, useState } from "react";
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

const typeColors = {
  customer: "bg-blue-100 text-blue-700 border border-blue-300",
  rider: "bg-green-100 text-green-700 border border-green-300",
  restaurant: "bg-purple-100 text-purple-700 border border-purple-300",
};

const apiNameColors = {
  pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  accepted: "bg-green-100 text-green-700 border border-green-300",
  completed: "bg-indigo-100 text-indigo-700 border border-indigo-300",
  rejected: "bg-red-100 text-red-700 border border-red-300",
};

const GoogleMapLogsWithoutOrder = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const itemsPerPage = 10;

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        "Get",
        "/orders/direction-googlemap-logs-without-order-id"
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

  // Clear filters
  const handleClearFilters = () => {
    setSearch("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  };

  // Filter logs based on search and filters
  const filteredLogs = logs.filter((log) => {
    const searchLower = search.toLowerCase().trim();

    // Text search filter
    const matchesSearch =
      !searchLower ||
      log._id?.toLowerCase().includes(searchLower) ||
      log.orderId?.toLowerCase().includes(searchLower) ||
      log.type?.toLowerCase().includes(searchLower) ||
      log.apiName?.toLowerCase().includes(searchLower);

    // Date range filter
    const logDate = new Date(log.createdAt);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Set end date to end of day for proper comparison
    if (end) {
      end.setHours(23, 59, 59, 999);
    }

    const matchesDateRange =
      (!start || logDate >= start) && (!end || logDate <= end);

    return matchesSearch && matchesDateRange;
  });

  // Pagination
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);

  // Calculate total API hits
  const totalApiHits = logs.length;

  if (loading)
    return <p className="text-center mt-10 text-sm sm:text-lg">Loading logs...</p>;

  if (error)
    return <p className="text-center mt-10 text-sm sm:text-base text-red-500">Error: {error}</p>;

  return (
    <div className="p-3 sm:p-6 font-sans bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 sm:gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800">
              Google Maps API Logs (Without Order ID)
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              These logs represent API calls made without an associated order ID
            </p>
          </div>
          <div className="bg-orange-100 border border-orange-300 rounded-lg px-3 sm:px-4 py-2 sm:py-3 w-full md:w-auto">
            <p className="text-xs sm:text-sm text-orange-800 font-medium">
              Total API Hits:{" "}
              <span className="text-lg sm:text-2xl font-bold">{totalApiHits}</span>
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-xl shadow-md p-3 sm:p-4 border border-gray-200">
          <input
            type="text"
            placeholder="🔍 Search by Log ID, Order ID, Type, API Name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="border border-gray-300 rounded-lg p-2 sm:p-3 w-full text-sm sm:text-base focus:ring-2 focus:ring-orange-500 focus:outline-none"
          />
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-md p-3 sm:p-4 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {/* Start Date */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-orange-500 focus:outline-none text-xs sm:text-sm"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-orange-500 focus:outline-none text-xs sm:text-sm"
              />
            </div>

            {/* Clear Filters Button */}
            <div className="flex items-end">
              <button
                onClick={handleClearFilters}
                className="bg-gray-500 hover:bg-gray-600 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium w-full transition-all duration-200"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Active Filters Display */}
          {(search || startDate || endDate) && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs sm:text-sm font-medium text-gray-700">
                  Active Filters:
                </span>
                {search && (
                  <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-[10px] sm:text-xs">
                    Search: {search}
                  </span>
                )}
                {startDate && (
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-[10px] sm:text-xs">
                    From: {new Date(startDate).toLocaleDateString()}
                  </span>
                )}
                {endDate && (
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-[10px] sm:text-xs">
                    To: {new Date(endDate).toLocaleDateString()}
                  </span>
                )}
                <span className="text-xs sm:text-sm text-gray-600">
                  ({filteredLogs.length} results)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-2xl shadow-lg border border-gray-200">
        <table className="min-w-[700px] w-full text-xs sm:text-sm">
          <thead className="bg-green-600 text-white sticky top-0">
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
                <th key={title} className="py-2 sm:py-3 px-2 sm:px-4 text-left font-medium text-xs sm:text-sm">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentLogs.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-8 sm:py-10 text-gray-500 text-xs sm:text-sm">
                  {search || startDate || endDate
                    ? "No matching logs found."
                    : "No API logs found without order ID."}
                </td>
              </tr>
            ) : (
              currentLogs.map((log, idx) => (
                <tr
                  key={log._id || idx}
                  className={`border-b ${
                    idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-orange-50 transition`}
                >
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-700 font-medium text-xs sm:text-sm">
                    {indexOfFirst + idx + 1}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-mono text-[10px] sm:text-xs text-gray-600 break-all">
                    {log._id || "-"}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-mono text-[10px] sm:text-xs text-gray-700">
                    <span className="px-1 sm:px-2 py-1 bg-red-100 text-red-700 rounded border border-red-300">
                      {log.orderId || "Without Order Id"}
                    </span>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <span
                      className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs rounded-full font-medium capitalize ${
                        typeColors[log.type?.toLowerCase()] ||
                        "bg-gray-100 text-gray-700 border border-gray-300"
                      }`}
                    >
                      {log.type || "-"}
                    </span>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <span
                      className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs rounded-full font-medium capitalize ${
                        apiNameColors[log.apiName?.toLowerCase()] ||
                        "bg-gray-100 text-gray-700 border border-gray-300"
                      }`}
                    >
                      {log.apiName || "-"}
                    </span>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-600 text-[10px] sm:text-xs">
                    {formatDate(log.createdAt)}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-600 text-[10px] sm:text-xs">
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-4 sm:mt-6 gap-3 sm:gap-0">
          <p className="text-xs sm:text-sm text-gray-600">
            Showing {indexOfFirst + 1} to{" "}
            {Math.min(indexOfLast, filteredLogs.length)} of{" "}
            {filteredLogs.length} logs
          </p>
          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 sm:px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                  : "bg-white text-orange-600 border-orange-500 hover:bg-orange-50"
              }`}
            >
              Previous
            </button>
            <span className="px-2 sm:px-3 py-2 text-xs sm:text-sm font-medium text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className={`px-3 sm:px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-all duration-200 ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                  : "bg-white text-orange-600 border-orange-500 hover:bg-orange-50"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Back Button */}
      <div className="mt-4 sm:mt-6">
        <a
          href="/orders/overall-orders"
          className="inline-block bg-gray-500 hover:bg-gray-600 text-white px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 w-full sm:w-auto text-center"
        >
          ← Back to Orders
        </a>
      </div>
    </div>
  );
};

export default GoogleMapLogsWithoutOrder;
