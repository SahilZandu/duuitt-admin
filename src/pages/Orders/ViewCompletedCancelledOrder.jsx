import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
  };
  return new Date(dateString).toLocaleString(undefined, options);
};

const statusColors = {
  completed: "bg-green-100 text-green-700 border border-green-300",
  pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
  cancelled: "bg-red-100 text-red-700 border border-red-300",
  deleted: "bg-gray-100 text-gray-700 border border-gray-300",
  rejected: "bg-red-200 text-red-800 border border-red-400",
  waiting_for_confirmation:
    "bg-yellow-50 text-yellow-700 border border-yellow-200",
  cooking: "bg-orange-100 text-orange-700 border border-orange-300",
  packing_processing: "bg-purple-100 text-purple-700 border border-purple-300",
  ready_to_pickup: "bg-indigo-100 text-indigo-700 border border-indigo-300",
  picked: "bg-blue-100 text-blue-700 border border-blue-300",
  declined: "bg-red-300 text-red-900 border border-red-500",
  refund_initiated: "bg-yellow-200 text-yellow-900 border border-yellow-400",
  refund_completed: "bg-green-200 text-green-900 border border-green-400",
};

const ViewCompletedCancelledOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await apiRequest(
        "Get",
        `/orders/view-completed-cancelled-order/${id}`
      );
      console.log("API Response:", res);
      if (res.data.status === "success") {
        const orderData = Array.isArray(res.data.data)
          ? res.data.data[0]
          : res.data.data;
        console.log("Order Data:", orderData);
        setOrder(orderData);
      } else {
        toast.error(res.data.message || "Failed to fetch order");
        setError(res.data.message || "Failed to fetch order");
      }
    } catch (err) {
      console.error(err);
      setError("Error fetching order details");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;
  if (!order)
    return <p className="text-center mt-10 text-gray-500">No order found.</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
      >
        ← Back
      </button>

      <div className="bg-white shadow-md rounded-xl p-6 border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Order Details - {order.order_id || order._id || "-"}
        </h1>

        {/* Customer & Basic Info */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <p>
              <span className="font-semibold text-gray-700">Customer:</span>{" "}
              {order.customer?.name || "-"} ({order.customer?.phone || "-"})
            </p>
            <p>
              <span className="font-semibold text-gray-700">Rider:</span>{" "}
              {order.rider?.name || "-"} ({order.rider?.phone || "-"})
            </p>
            <p>
              <span className="font-semibold text-gray-700">Status:</span>{" "}
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  statusColors[order.status?.toLowerCase()] ||
                  "bg-gray-100 text-gray-700"
                }`}
              >
                {order.status || "-"}
              </span>
            </p>
            <p>
              <span className="font-semibold text-gray-700">Order Type:</span>{" "}
              {order.order_type || "-"}
            </p>
          </div>

          <div>
            <p>
              <span className="font-semibold text-gray-700">Total Amount:</span>{" "}
              {order.total_amount || order.billing_detail?.total_amount || 0}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Payment Mode:</span>{" "}
              {order.payment_mode || "-"}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Tracking ID:</span>{" "}
              {order.tracking_id || "-"}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Distance:</span>{" "}
              {order.distance ? `${order.distance} km` : "-"}
            </p>
          </div>
        </div>

        {/* Order Timeline */}
        <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-5 rounded-xl shadow-sm">
          <h3 className="text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-blue-600">📅</span> Order Timeline
          </h3>
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-[11px] top-[16px] bottom-[16px] w-0.5 bg-gradient-to-b from-blue-400 via-purple-400 to-green-400"></div>

            <div className="space-y-4">
              {/* Order Date */}
              <div className="relative flex items-start gap-4 pl-1">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 border-4 border-blue-100 shadow-md z-10"></div>
                <div className="flex-1 bg-white rounded-lg p-3 shadow-sm border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                    Order Date
                  </p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              {/* Customer Pickup Time */}
              {order.customer_pickup_time && (
                <div className="relative flex items-start gap-4 pl-1">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 border-4 border-purple-100 shadow-md z-10"></div>
                  <div className="flex-1 bg-white rounded-lg p-3 shadow-sm border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 uppercase tracking-wide">
                      Pickup Time
                    </p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">
                      {formatDate(order.customer_pickup_time)}
                    </p>
                  </div>
                </div>
              )}

              {/* Order Status - Completed/Cancelled/etc */}
              {order.updatedAt && (
                <div className="relative flex items-start gap-4 pl-1">
                  <div
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-4 shadow-md z-10 flex items-center justify-center ${
                      order.status?.toLowerCase() === "completed"
                        ? "bg-green-500 border-green-100"
                        : order.status?.toLowerCase() === "cancelled"
                        ? "bg-red-500 border-red-100"
                        : order.status?.toLowerCase() === "declined"
                        ? "bg-red-600 border-red-100"
                        : "bg-gray-500 border-gray-100"
                    }`}
                  >
                    <span className="text-white text-xs">
                      {order.status?.toLowerCase() === "completed" ? "✓" : "✕"}
                    </span>
                  </div>
                  <div
                    className={`flex-1 bg-white rounded-lg p-3 shadow-sm border ${
                      order.status?.toLowerCase() === "completed"
                        ? "border-green-100"
                        : order.status?.toLowerCase() === "cancelled"
                        ? "border-red-100"
                        : order.status?.toLowerCase() === "declined"
                        ? "border-red-100"
                        : "border-gray-100"
                    }`}
                  >
                    <p
                      className={`text-xs font-medium uppercase tracking-wide ${
                        order.status?.toLowerCase() === "completed"
                          ? "text-green-600"
                          : order.status?.toLowerCase() === "cancelled"
                          ? "text-red-600"
                          : order.status?.toLowerCase() === "declined"
                          ? "text-red-600"
                          : "text-gray-600"
                      }`}
                    >
                      Order {order.status || "Updated"}
                    </p>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">
                      {formatDate(order.updatedAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cancellation Info */}
        {(order.cancel_reason ||
          order.reason_of_cancellation ||
          order.order_cancel_by) && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-lg mb-6">
            <p>
              <span className="font-semibold text-red-700">Cancelled By:</span>{" "}
              {order.order_cancel_by || "-"}
            </p>
            <p>
              <span className="font-semibold text-red-700">
                Cancellation Reason:
              </span>{" "}
              {order.cancel_reason || order.reason_of_cancellation || "-"}
            </p>
          </div>
        )}

        {/* Ride / Parcel Order */}
        {["ride", "parcel"].includes(order.order_type) && (
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🚚</span> Delivery Route
            </h2>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3">
                <p className="text-white font-semibold text-sm">
                  Track Your Delivery
                </p>
              </div>

              <div className="p-6">
                <div className="relative">
                  {/* Route Line */}
                  <div className="absolute left-[23px] top-[50px] bottom-[50px] w-1 bg-gradient-to-b from-emerald-400 via-blue-400 to-rose-400"></div>

                  <div className="space-y-8">
                    {/* Starting Point */}
                    <div className="relative flex gap-5">
                      <div className="flex-shrink-0 flex flex-col items-center z-10">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-xl flex items-center justify-center ring-4 ring-white">
                          <span className="text-white text-xl font-bold">
                            A
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-full">
                          PICKUP
                        </span>
                      </div>

                      <div className="flex-1 bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-5 shadow-sm border-l-4 border-emerald-500">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                            <span className="text-lg">📍</span>
                          </div>
                          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                            Starting Point
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-gray-800 leading-relaxed">
                          {order.sender_address?.address || "-"}
                        </p>
                        {order.sender_address?.geo_location && (
                          <div className="mt-3 inline-flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200">
                            <span className="text-red-500">📌</span>
                            <span className="font-mono">
                              {Number(
                                order.sender_address.geo_location.lat
                              ).toFixed(6)}
                              ,{" "}
                              {Number(
                                order.sender_address.geo_location.lng
                              ).toFixed(6)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Distance Badge */}
                    {order.distance && (
                      <div className="relative flex justify-center -my-2">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2.5 rounded-full shadow-lg border-4 border-white text-sm font-bold flex items-center gap-2 z-10">
                          <span>🚗</span>
                          <span>{order.distance} km</span>
                        </div>
                      </div>
                    )}

                    {/* End Point */}
                    <div className="relative flex gap-5">
                      <div className="flex-shrink-0 flex flex-col items-center z-10">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-xl flex items-center justify-center ring-4 ring-white">
                          <span className="text-white text-xl font-bold">
                            B
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-rose-700 mt-2 bg-rose-50 px-2 py-0.5 rounded-full">
                          DROPOFF
                        </span>
                      </div>

                      <div className="flex-1 bg-gradient-to-br from-rose-50 to-white rounded-2xl p-5 shadow-sm border-l-4 border-rose-500">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                            <span className="text-lg">🎯</span>
                          </div>
                          <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                            Destination
                          </p>
                        </div>
                        {order.receiver_address?.name && (
                          <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
                            <span>👤</span> {order.receiver_address.name}
                          </p>
                        )}
                        <p className="text-sm font-semibold text-gray-800 leading-relaxed">
                          {order.receiver_address?.address || "-"}
                        </p>
                        {order.receiver_address?.geo_location && (
                          <div className="mt-3 inline-flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200">
                            <span className="text-red-500">📌</span>
                            <span className="font-mono">
                              {Number(
                                order.receiver_address.geo_location.lat
                              ).toFixed(6)}
                              ,{" "}
                              {Number(
                                order.receiver_address.geo_location.lng
                              ).toFixed(6)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Food Order */}
        {order.order_type === "food" && (
          <div className="space-y-4 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span>🍔</span> Food Order Details
            </h2>

            {/* Restaurant Info */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md">
                  <span className="text-4xl">🍽️</span>
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-orange-100 uppercase tracking-wider mb-1">
                    Restaurant
                  </p>
                  <p className="text-lg font-bold text-white">
                    {order.restaurant?.name || "-"}
                  </p>
                  <p className="text-sm text-orange-100 flex items-center gap-1 mt-1">
                    <span>📞</span> {order.restaurant?.phone || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Delivery Route */}
            <h3 className="text-lg font-bold text-gray-800 mt-6 mb-3 flex items-center gap-2">
              <span>🛵</span> Delivery Route
            </h3>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3">
                <p className="text-white font-semibold text-sm">
                  Track Your Food Order
                </p>
              </div>

              <div className="p-6">
                <div className="relative">
                  {/* Route Line */}
                  <div className="absolute left-[23px] top-[50px] bottom-[50px] w-1 bg-gradient-to-b from-orange-400 via-amber-400 to-emerald-400"></div>

                  <div className="space-y-8">
                    {/* Starting Point - Restaurant */}
                    <div className="relative flex gap-5">
                      <div className="flex-shrink-0 flex flex-col items-center z-10">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 shadow-xl flex items-center justify-center ring-4 ring-white">
                          <span className="text-white text-xl">🏪</span>
                        </div>
                        <span className="text-[10px] font-bold text-orange-700 mt-2 bg-orange-50 px-2 py-0.5 rounded-full">
                          RESTAURANT
                        </span>
                      </div>

                      <div className="flex-1 bg-gradient-to-br from-orange-50 to-white rounded-2xl p-5 shadow-sm border-l-4 border-orange-500">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                            <span className="text-lg">📍</span>
                          </div>
                          <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">
                            Pickup Location
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-gray-800 leading-relaxed">
                          {order.sender_address?.address || "-"}
                        </p>
                        {order.sender_address?.geo_location && (
                          <div className="mt-3 inline-flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200">
                            <span className="text-red-500">📌</span>
                            <span className="font-mono">
                              {Number(
                                order.sender_address.geo_location.lat
                              ).toFixed(6)}
                              ,{" "}
                              {Number(
                                order.sender_address.geo_location.lng
                              ).toFixed(6)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Distance Badge */}
                    {order.distance && (
                      <div className="relative flex justify-center -my-2">
                        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white px-6 py-2.5 rounded-full shadow-lg border-4 border-white text-sm font-bold flex items-center gap-2 z-10">
                          <span>🛵</span>
                          <span>{order.distance} km</span>
                        </div>
                      </div>
                    )}

                    {/* End Point - Customer */}
                    <div className="relative flex gap-5">
                      <div className="flex-shrink-0 flex flex-col items-center z-10">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-xl flex items-center justify-center ring-4 ring-white">
                          <span className="text-white text-xl">🏠</span>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 mt-2 bg-emerald-50 px-2 py-0.5 rounded-full">
                          CUSTOMER
                        </span>
                      </div>

                      <div className="flex-1 bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-5 shadow-sm border-l-4 border-emerald-500">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                            <span className="text-lg">🎯</span>
                          </div>
                          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                            Delivery Address
                          </p>
                        </div>
                        {order.receiver_address?.name && (
                          <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
                            <span>👤</span> {order.receiver_address.name}
                          </p>
                        )}
                        <p className="text-sm font-semibold text-gray-800 leading-relaxed">
                          {order.receiver_address?.address || "-"}
                        </p>
                        {order.receiver_address?.geo_location && (
                          <div className="mt-3 inline-flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200">
                            <span className="text-red-500">📌</span>
                            <span className="font-mono">
                              {Number(
                                order.receiver_address.geo_location.lat
                              ).toFixed(6)}
                              ,{" "}
                              {Number(
                                order.receiver_address.geo_location.lng
                              ).toFixed(6)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <p className="font-semibold text-gray-700 mb-2">Items:</p>

              {order.cartItems && order.cartItems.length > 0 ? (
                <div className="overflow-x-auto rounded-lg border border-gray-100 shadow-sm">
                  <table className="min-w-full bg-white text-sm">
                    <thead className="bg-gray-100 text-gray-700 font-medium">
                      <tr>
                        <th className="py-2 px-3 text-left">#</th>
                        <th className="py-2 px-3 text-left">Item Name</th>
                        <th className="py-2 px-3 text-left">Variant</th>
                        <th className="py-2 px-3 text-left">Veg / Non-Veg</th>
                        <th className="py-2 px-3 text-right">Price</th>
                        <th className="py-2 px-3 text-right">Qty</th>
                        <th className="py-2 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.cartItems.map((item, idx) => (
                        <tr
                          key={idx}
                          className="border-t border-gray-100 hover:bg-gray-50 transition"
                        >
                          <td className="py-2 px-3">{idx + 1}</td>
                          <td className="py-2 px-3 font-medium text-gray-800 flex items-center gap-1">
                            {item.food_item_name || "Unnamed Item"}
                          </td>
                          <td className="py-2 px-3 text-gray-600">
                            {item.varient_name}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`font-semibold ${
                                item.veg_nonveg === "veg"
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {item.veg_nonveg?.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right text-gray-700">
                            {item.varient_price}
                          </td>
                          <td className="py-2 px-3 text-right text-gray-700">
                            {item.quantity}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-gray-800">
                            {(item.varient_price * item.quantity).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="ml-6 text-gray-500">No items found</p>
              )}
            </div>
          </div>
        )}

        {/* Billing Details */}
        {order.billing_detail && (
          <div className="mt-6 bg-gray-50 border border-gray-200 p-5 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">
              Billing Details
            </h2>

            {order.order_type === "food" ? (
              // 🧾 Food Order Billing Table
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm bg-white border rounded-lg">
                  <tbody className="text-gray-700">
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Item Subtotal</td>
                      <td className="py-2 px-3 text-right">
                        {order.billing_detail.item_sub_total_amount?.toFixed(
                          2
                        ) || 0}
                      </td>
                    </tr>
                    {order.billing_detail.discount > 0 && (
                      <>
                        <tr className="border-b bg-green-50">
                          <td className="py-2 px-3 font-semibold flex items-center gap-2">
                            <span>🎟️</span> Coupon Code
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-green-700">
                            {order.billing_detail.coupon_code || "N/A"}
                          </td>
                        </tr>
                        <tr className="border-b bg-green-50">
                          <td className="py-2 px-3 font-semibold flex items-center gap-2">
                            <span>💰</span> Discount Applied
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-green-600">
                            -{order.billing_detail.discount?.toFixed(2) || 0}
                          </td>
                        </tr>
                      </>
                    )}
                    {order.billing_detail.discount === 0 && (
                      <tr className="border-b">
                        <td className="py-2 px-3 font-semibold">Discount</td>
                        <td className="py-2 px-3 text-right text-gray-500">
                          0.00
                        </td>
                      </tr>
                    )}
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">
                        Restaurant Charge
                      </td>
                      <td className="py-2 px-3 text-right">
                        {order.billing_detail.restaurant_charge_amount?.toFixed(
                          2
                        ) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Platform Fee</td>
                      <td className="py-2 px-3 text-right">
                        {order.billing_detail.platform_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">GST</td>
                      <td className="py-2 px-3 text-right">
                        {order.billing_detail.gst_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Delivery Fee</td>
                      <td className="py-2 px-3 text-right">
                        {order.billing_detail.delivery_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    {order.billing_detail.admin_commission_amount !==
                      undefined && (
                      <tr className="border-b bg-yellow-50">
                        <td className="py-2 px-3 font-semibold flex items-center gap-2">
                          <span>👑</span> Admin Commission
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-yellow-700">
                          {order.billing_detail.admin_commission_amount?.toFixed(
                            2
                          ) || 0}
                        </td>
                      </tr>
                    )}
                    <tr className="bg-gradient-to-r from-green-50 to-emerald-50">
                      <td className="py-3 px-3 font-bold text-gray-800 text-base flex items-center gap-2">
                        <span>💵</span> Total Amount
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-green-700 text-base">
                        {order.billing_detail.total_amount?.toFixed(2) || 0}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="mt-4 grid sm:grid-cols-2 gap-3 text-gray-700">
                  <p>
                    <span className="font-semibold">Payment Method:</span>{" "}
                    {order.billing_detail.payment_method_id || "-"}
                  </p>
                  {order.billing_detail.transaction_id && (
                    <p>
                      <span className="font-semibold">Transaction ID:</span>{" "}
                      {order.billing_detail.transaction_id}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold">Payment Status:</span>{" "}
                    {order.billing_detail.payment_status || "-"}
                  </p>
                  {order.billing_detail.invoice_no && (
                    <p>
                      <span className="font-semibold">Invoice No:</span>{" "}
                      {order.billing_detail.invoice_no}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              // 🚚 Logistics / Ride Billing
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-indigo-500 px-5 py-3">
                  <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                    <span>💰</span> Payment Breakdown
                  </h3>
                </div>

                <div className="p-5 space-y-3">
                  {/* Fee Items */}
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-500">🚚</span>
                      <span className="text-sm font-medium text-gray-700">
                        Delivery Fee
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {order.billing_detail.delivery_fee || 0}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-purple-500">📏</span>
                      <span className="text-sm font-medium text-gray-700">
                        Distance Fee
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {order.billing_detail.distance_fee || 0}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-500">⚡</span>
                      <span className="text-sm font-medium text-gray-700">
                        Platform Fee
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {order.billing_detail.platform_fee || 0}
                    </span>
                  </div>

                  {order.billing_detail.discount > 0 && (
                    <>
                      <div className="flex justify-between items-center py-2 border-b border-gray-100 bg-green-50">
                        <div className="flex items-center gap-2">
                          <span className="text-green-500">🎟️</span>
                          <span className="text-sm font-medium text-gray-700">
                            Coupon Code
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-green-700">
                          {order.billing_detail.coupon_code || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2 border-b border-gray-100 bg-green-50">
                        <div className="flex items-center gap-2">
                          <span className="text-green-500">🎁</span>
                          <span className="text-sm font-medium text-gray-700">
                            Discount Applied
                          </span>
                        </div>
                        <span className="text-sm font-semibold text-green-600">
                          -{order.billing_detail.discount || 0}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-orange-500">📊</span>
                      <span className="text-sm font-medium text-gray-700">
                        GST Fee
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {order.billing_detail.gst_fee || 0}
                    </span>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center py-3 mt-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg px-4 border-2 border-green-200">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">💵</span>
                      <span className="text-base font-bold text-gray-800">
                        Total Amount
                      </span>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      {order.total_amount ||
                        order.billing_detail.total_amount ||
                        0}
                    </span>
                  </div>
                  {order.admin_commission_amount !== undefined && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className="text-yellow-500">👑</span>
                        <span className="text-sm font-medium text-gray-700">
                          Admin Commission
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        {order.admin_commission_amount || 0}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Order Status Timeline */}
        {order.status_timing && (
          <div className="mt-6 bg-gray-50 border border-gray-200 p-5 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">
              Order Status Timeline
            </h2>

            <div className="relative pl-6 border-l-2 border-gray-300">
              {[
                {
                  key: "waiting_for_confirmation",
                  label: "Waiting for Confirmation",
                },
                { key: "cooking", label: "Cooking Started" },
                { key: "packing_processing", label: "Packing Processing" },
                { key: "ready_to_pickup", label: "Ready to Pickup" },
                { key: "picked", label: "Picked by Rider" },
                { key: "completed", label: "Order Completed" },
                { key: "declined", label: "Order Declined" },
                { key: "cancelled", label: "Order Cancelled" },
              ].map((stage, idx) => {
                const time = order.status_timing[stage.key];
                const isCompleted = !!time;
                const isLast = idx === 7;
                return (
                  <div
                    key={stage.key}
                    className={`relative mb-6 last:mb-0 flex items-start ${
                      isCompleted ? "opacity-100" : "opacity-60"
                    }`}
                  >
                    {/* Step Circle */}
                    <div
                      className={`absolute -left-[10px] top-1 w-5 h-5 rounded-full border-2 ${
                        isCompleted
                          ? "bg-green-500 border-green-600"
                          : "bg-gray-200 border-gray-400"
                      }`}
                    ></div>

                    {/* Step Content */}
                    <div className="ml-6">
                      <p
                        className={`font-semibold ${
                          isCompleted ? "text-green-700" : "text-gray-600"
                        }`}
                      >
                        {stage.label}
                      </p>
                      {time ? (
                        <p className="text-sm text-gray-500">
                          {new Date(time).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400 italic">
                          Pending...
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewCompletedCancelledOrder;
