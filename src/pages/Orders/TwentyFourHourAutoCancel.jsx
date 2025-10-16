import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";

const statusColors = {
  completed: "bg-green-100 text-green-700 border border-green-300",
  pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  canceled: "bg-red-100 text-red-700 border border-red-300",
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

const TwentyFourHourAutoCancel = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await apiRequest(
          "Get",
          "/orders/get-order-cancel-24hrs-automatically"
        );
        const ordersArray = Array.isArray(res.data.data) ? res.data.data : [];
        setOrders(ordersArray);
      } catch (err) {
        setError(err.message || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading)
    return <p className="text-center mt-10 text-lg">Loading orders...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-500">Error: {error}</p>;

  const filteredOrders = orders.filter((order) => {
    const searchLower = search.toLowerCase();
    return (
      order.customer?.name?.toLowerCase().includes(searchLower) ||
      order.rider?.name?.toLowerCase().includes(searchLower) ||
      order.order_id?.toLowerCase().includes(searchLower) ||
      order.restaurant?.name?.toLowerCase().includes(searchLower) ||
      order.status?.toLowerCase().includes(searchLower) ||
      order.order_type?.toLowerCase().includes(searchLower) ||
      order.customer?.phone?.toLowerCase().includes(searchLower)
    );
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  return (
    <div className="p-6 font-sans bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-3xl font-semibold text-gray-800">
          🕒 4-Hour Auto Cancel Orders
        </h1>
        <input
          type="text"
          placeholder="🔍 Search by Order ID, Customer, Rider..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-xl p-3 w-full md:w-96 focus:ring-2 focus:ring-green-500 focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto bg-white rounded-2xl shadow-lg border border-gray-200">
        <table className="min-w-full text-sm">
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
                "Created",
                "Updated",
              ].map((title) => (
                <th key={title} className="py-3 px-4 text-left font-medium">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentOrders.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center py-10 text-gray-500">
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
                  <td className="py-3 px-4 font-medium text-gray-700">
                    {order._id}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-800">
                      {order.customer?.name || "-"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {order.customer?.phone}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-800">
                      {order.rider?.name || "-"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {order.rider?.phone}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-800">
                      {order.restaurant?.name || "-"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {order.restaurant?.phone}
                    </div>
                  </td>
                  <td className="py-3 px-4 capitalize">{order.order_type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 text-xs rounded-full font-medium ${
                        statusColors[order.status?.toLowerCase()] ||
                        "bg-gray-100 text-gray-700 border border-gray-300"
                      }`}
                    >
                      {order.status}
                    </span>
                    <br />
                    <span className="text-xs text-gray-500">
                      {order.order_cancel_by}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-800">
                    {order.total_amount || "0.00"}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {formatDate(order.updatedAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-end mt-6 gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all duration-200 ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed border-gray-300"
                : "bg-white text-green-600 border-green-500 hover:bg-green-50"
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
                : "bg-white text-green-600 border-green-500 hover:bg-green-50"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TwentyFourHourAutoCancel;
