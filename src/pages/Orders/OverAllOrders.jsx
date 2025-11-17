import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  "find-rider": "bg-indigo-100 text-indigo-700 border border-indigo-300",
  accepted: "bg-blue-100 text-blue-700 border border-blue-300",
  arrive_to_pick: "bg-purple-100 text-purple-700 border border-purple-300",
  picked: "bg-green-100 text-green-700 border border-green-300",
  arrived_to_destination: "bg-teal-100 text-teal-700 border border-teal-300",
  rejected: "bg-red-100 text-red-700 border border-red-300",
  completed: "bg-green-200 text-green-800 border border-green-400",
  cancelled: "bg-red-200 text-red-800 border border-red-400",
  deleted: "bg-gray-200 text-gray-700 border border-gray-300",
  waiting_for_confirmation:
    "bg-orange-100 text-orange-700 border border-orange-300",
  cooking: "bg-yellow-200 text-yellow-800 border border-yellow-400",
  packing_processing: "bg-pink-100 text-pink-700 border border-pink-300",
  ready_to_pickup: "bg-purple-200 text-purple-800 border border-purple-400",
  declined: "bg-red-300 text-red-900 border border-red-500",
  refund_initiated: "bg-blue-200 text-blue-800 border border-blue-400",
  refund_completed: "bg-green-300 text-green-900 border border-green-500",
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const options = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleString(undefined, options);
};

const OverAllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReasonError, setCancelReasonError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const itemsPerPage = 10;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        "Get",
        "/orders/get-all-completed-cancelled-orders"
      );
      const ordersArray = Array.isArray(res.data.data) ? res.data.data : [];
      setOrders(ordersArray);
    } catch (err) {
      setError(err.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- CANCEL ORDER ----------------
  const handleCancelClick = (order) => {
    setSelectedOrder(order);
    setCancelReason("");
    setShowCancelModal(true);
  };

  const handleCancelOrder = async () => {
    const reason = cancelReason.trim();
    if (!reason) {
      setCancelReasonError("Cancellation reason is required.");
      return;
    }
    if (reason.length < 5) {
      setCancelReasonError("Reason must be at least 5 characters long.");
      return;
    }

    try {
      const res = await apiRequest(
        "Post",
        "/orders/cancel-not-completed-order-admin",
        {
          order_id: selectedOrder._id,
          reason,
        }
      );

      if (res.data.status === "success") {
        toast.success("Order cancelled successfully");
        setShowCancelModal(false);
        setCancelReasonError("");
        fetchOrders();
      } else {
        setCancelReasonError(res.data.message || "Failed to cancel order");
      }
    } catch (err) {
      console.error(err);
      setCancelReasonError("An error occurred while cancelling the order.");
    }
  };

  // ---------------- CLEAR FILTERS ----------------
  const handleClearFilters = () => {
    setSearch("");
    setStartDate("");
    setEndDate("");
    setStatusFilter("");
    setCurrentPage(1);
  };

  // Get unique statuses from orders
  const uniqueStatuses = [
    ...new Set(orders.map((order) => order.status).filter(Boolean)),
  ].sort();

  // ---------------- FILTER & PAGINATION ----------------
  const filteredOrders = orders.filter((order) => {
    const searchLower = search.toLowerCase().trim();

    // Text search filter - if no search term, match all
    const matchesSearch =
      !searchLower ||
      order.customer?.name?.toLowerCase().includes(searchLower) ||
      order.rider?.name?.toLowerCase().includes(searchLower) ||
      order._id?.toLowerCase().includes(searchLower) ||
      order.order_id?.toLowerCase().includes(searchLower) ||
      order.restaurant?.name?.toLowerCase().includes(searchLower) ||
      order.status?.toLowerCase().includes(searchLower) ||
      order.order_type?.toLowerCase().includes(searchLower) ||
      String(order.customer?.phone || "")
        .toLowerCase()
        .includes(searchLower) ||
      String(order.rider?.phone || "")
        .toLowerCase()
        .includes(searchLower) ||
      String(order.restaurant?.phone || "")
        .toLowerCase()
        .includes(searchLower);

    // Status filter
    const matchesStatus = statusFilter
      ? order.status?.toLowerCase() === statusFilter.toLowerCase()
      : true;

    // Date range filter
    const orderDate = new Date(order.createdAt);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Set end date to end of day for proper comparison
    if (end) {
      end.setHours(23, 59, 59, 999);
    }

    const matchesDateRange =
      (!start || orderDate >= start) && (!end || orderDate <= end);

    return matchesSearch && matchesStatus && matchesDateRange;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  if (loading)
    return <p className="text-center mt-10 text-sm sm:text-lg">Loading orders...</p>;
  if (error)
    return <p className="text-center mt-10 text-sm sm:text-base text-red-500">Error: {error}</p>;

  return (
    <div className="p-3 sm:p-6 font-sans bg-gray-50 min-h-screen">
      <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 sm:gap-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800">
            📦 OverAll Orders List
          </h1>
          <input
            type="text"
            placeholder="🔍 Search by Order ID, Customer, Rider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-300 rounded-xl p-2 sm:p-3 w-full md:w-96 text-sm sm:text-base focus:ring-2 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-md p-3 sm:p-4 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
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
                className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-green-500 focus:outline-none text-xs sm:text-sm"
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
                className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-green-500 focus:outline-none text-xs sm:text-sm"
              />
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded-lg p-2 w-full focus:ring-2 focus:ring-green-500 focus:outline-none text-xs sm:text-sm"
              >
                <option value="">All Statuses</option>
                {uniqueStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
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
          {(search || startDate || endDate || statusFilter) && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs sm:text-sm font-medium text-gray-700">
                  Active Filters:
                </span>
                {search && (
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-[10px] sm:text-xs">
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
                {statusFilter && (
                  <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-[10px] sm:text-xs">
                    Status: {statusFilter}
                  </span>
                )}
                <span className="text-xs sm:text-sm text-gray-600">
                  ({filteredOrders.length} results)
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-2xl shadow-lg border border-gray-200">
        <table className="min-w-[800px] w-full text-xs sm:text-sm">
          <thead className="bg-green-600 text-white sticky top-0">
            <tr>
              {[
                "Order ID",
                "Customer",
                "Rider",
                "Restaurant",
                "Type",
                "Status",
                "Amount",
                "Order Created",
                "Order Picked",
                "Order Completed",
                "Action",
              ].map((title) => (
                <th key={title} className="py-2 sm:py-3 px-2 sm:px-4 text-left font-medium text-xs sm:text-sm">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentOrders.length === 0 ? (
              <tr>
                <td colSpan="11" className="text-center py-8 sm:py-10 text-gray-500 text-xs sm:text-sm">
                  No matching orders found.
                </td>
              </tr>
            ) : (
              currentOrders.map((order, idx) => (
                <tr
                  key={order._id}
                  className={`border-b ${
                    idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } hover:bg-green-50 transition`}
                >
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-700 break-all text-[10px] sm:text-xs">
                    {order._id}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <div className="font-semibold text-gray-800 text-xs sm:text-sm">
                      {order.customer?.name || "-"}
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {order.customer?.phone}
                    </div>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <div className="font-semibold text-gray-800 text-xs sm:text-sm">
                      {order.rider?.name || "-"}
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {order.rider?.phone}
                    </div>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <div className="font-semibold text-gray-800 text-xs sm:text-sm">
                      {order.restaurant?.name || "-"}
                    </div>
                    <div className="text-[10px] sm:text-xs text-gray-500">
                      {order.restaurant?.phone}
                    </div>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 capitalize text-xs sm:text-sm">{order.order_type}</td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4">
                    <span
                      className={`px-2 sm:px-3 py-1 text-[10px] sm:text-xs rounded-full font-medium ${
                        statusColors[order.status?.toLowerCase()] ||
                        "bg-gray-100 text-gray-700 border border-gray-300"
                      }`}
                    >
                      {order.status}
                    </span>
                    <br />
                    <span className="text-[10px] sm:text-xs text-gray-500">
                      {order.order_cancel_by}
                    </span>
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 font-semibold text-gray-800 text-xs sm:text-sm">
                    {order.total_amount || "0.00"}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-600 text-[10px] sm:text-xs">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-600 text-[10px] sm:text-xs">
                    {formatDate(order.customer_pickup_time)}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 text-gray-600 text-[10px] sm:text-xs">
                    {formatDate(order.updatedAt)}
                  </td>
                  <td className="py-2 sm:py-3 px-2 sm:px-4 flex flex-col gap-1">
                    <a
                      href={`/orders/view/${order._id}`}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded-md text-[10px] sm:text-xs font-medium shadow text-center"
                      target="_blank"
                    >
                      View
                    </a>
                    <a
                      href={`/orders/googlemap-logs/${order._id}`}
                      className="bg-green-500 hover:bg-green-600 text-white px-2 sm:px-3 py-1 rounded-md text-[10px] sm:text-xs font-medium shadow text-center"
                      target="_blank"
                    >
                      View Logs
                    </a>
                    {![
                      "cancelled",
                      "completed",
                      "deleted",
                      "rejected",
                    ].includes(order.status?.toLowerCase()) ? (
                      <button
                        onClick={() => handleCancelClick(order)}
                        className="bg-red-500 hover:bg-red-600 text-white px-2 sm:px-3 py-1 rounded-md text-[10px] sm:text-xs font-medium shadow"
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="text-gray-400 text-[10px] sm:text-xs italic">
                        {["cancelled"].includes(order.status?.toLowerCase())
                          ? "Already Cancelled"
                          : "Not Available"}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-end items-center mt-4 sm:mt-6 gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 sm:px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-all duration-200 ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                : "bg-white text-green-600 border-green-500 hover:bg-green-50"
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
                : "bg-white text-green-600 border-green-500 hover:bg-green-50"
            }`}
          >
            Next
          </button>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-xl shadow-xl w-full sm:w-96 p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">
              Cancel Order
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mb-4 break-words">
              Provide a reason for cancelling order{" "}
              <span className="font-semibold break-all">{selectedOrder?._id}</span>
            </p>
            <textarea
              rows="3"
              value={cancelReason}
              onChange={(e) => {
                setCancelReason(e.target.value);
                if (cancelReasonError) setCancelReasonError("");
              }}
              placeholder="Enter reason here..."
              className="w-full border border-gray-300 rounded-md p-2 text-xs sm:text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
            />
            {cancelReasonError && (
              <p className="text-red-500 text-[10px] sm:text-xs mt-1">{cancelReasonError}</p>
            )}
            <div className="flex flex-col sm:flex-row justify-end gap-2 mt-5">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-3 sm:px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-xs sm:text-sm w-full sm:w-auto"
              >
                Close
              </button>
              <button
                onClick={handleCancelOrder}
                className="px-3 sm:px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-xs sm:text-sm w-full sm:w-auto"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverAllOrders;
