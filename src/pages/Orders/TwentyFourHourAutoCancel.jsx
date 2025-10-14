import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";

const statusColors = {
  completed: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  canceled: "bg-red-100 text-red-800",
};

const formatDate = (dateString) => {
  const options = {
    day: "2-digit",
    month: "2-digit",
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
  const itemsPerPage = 5;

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

  if (loading) return <p className="text-center mt-10">Loading orders...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-500">Error: {error}</p>;

  const filteredOrders = orders.filter(
    (order) =>
      order.customer?.name.toLowerCase().includes(search.toLowerCase()) ||
      order.rider?.name.toLowerCase().includes(search.toLowerCase()) ||
      order.order_id.toLowerCase().includes(search.toLowerCase())
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  return (
    <div className="p-6 font-sans">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-2xl font-semibold">24-Hour Auto Cancel Orders</h1>
        <input
          type="text"
          placeholder="Search by Order ID, Customer, or Rider"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md p-2 w-full md:w-96"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg">
          <thead className="bg-green-600 text-white">
            <tr>
              {[
                "Order ID",
                "Customer",
                "Rider",
                "Order Type",
                "Status",
                "Total Amount",
                "Weight",
                "Delivery Fee",
                "Created At",
                "Updated At",
              ].map((title) => (
                <th key={title} className="py-2 px-4 text-left">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentOrders.length === 0 ? (
              <tr>
                <td colSpan="9" className="text-center py-6">
                  No orders found.
                </td>
              </tr>
            ) : (
              currentOrders.map((order, idx) => (
                <tr
                  key={order._id}
                  className={`border-b hover:bg-gray-50 ${
                    idx % 2 === 0 ? "bg-gray-50" : "bg-white"
                  } transition-colors`}
                >
                  <td className="py-2 px-4">{order.order_id}</td>
                  <td className="py-2 px-4">
                    {order.customer?.name} <br />
                    <span className="text-sm text-gray-500">
                      {order.customer?.phone}, {order.customer?.email}
                    </span>
                  </td>
                  <td className="py-2 px-4">
                    {order.rider?.name} <br />
                    <span className="text-sm text-gray-500">
                      {order.rider?.phone}, {order.rider?.email}
                    </span>
                  </td>
                  <td className="py-2 px-4">{order.order_type}</td>
                  <td className="py-2 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColors[order.status?.toLowerCase()] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {order.status}
                    </span>
                    <br />
                    <small className="text-gray-500">
                      {order?.order_cancel_by}
                    </small>
                  </td>

                  <td className="py-2 px-4">{order.total_amount}</td>
                  <td className="py-2 px-4">{order.weight}</td>
                  <td className="py-2 px-4">
                    {order.billing_detail?.delivery_fee}
                  </td>
                  <td className="py-2 px-4">{formatDate(order.createdAt)}</td>
                  <td className="py-2 px-4">{formatDate(order.updatedAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex gap-2 flex-wrap mt-4">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded border ${
                currentPage === page
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-blue-600 border-blue-600"
              } transition-colors`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TwentyFourHourAutoCancel;
