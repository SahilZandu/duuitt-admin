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
              ₹{order.total_amount || 0}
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
            <p>
              <span className="font-semibold text-gray-700">Created At:</span>{" "}
              {formatDate(order.createdAt)}
            </p>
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
          <div className="space-y-3 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
              Delivery Details
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p>
                  <span className="font-semibold text-gray-700">
                    Sender Address:
                  </span>{" "}
                  {order.sender_address?.address || "-"}
                </p>
                {order.sender_address?.geo_location && (
                  <p className="text-sm text-gray-500 ml-4">
                    📍 Lat: {order.sender_address.geo_location.lat}, Lng:{" "}
                    {order.sender_address.geo_location.lng}
                  </p>
                )}
              </div>

              <div>
                <p>
                  <span className="font-semibold text-gray-700">
                    Receiver Name:
                  </span>{" "}
                  {order.receiver_address?.name || "-"}
                </p>
                <p>
                  <span className="font-semibold text-gray-700">
                    Receiver Address:
                  </span>{" "}
                  {order.receiver_address?.address || "-"}
                </p>
                {order.receiver_address?.geo_location && (
                  <p className="text-sm text-gray-500 ml-4">
                    📍 Lat: {order.receiver_address.geo_location.lat}, Lng:{" "}
                    {order.receiver_address.geo_location.lng}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Food Order */}
        {order.order_type === "food" && (
          <div className="space-y-3 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
              Food Order Details
            </h2>
            <p>
              <span className="font-semibold text-gray-700">Restaurant:</span>{" "}
              {order.restaurant?.name || "-"} ({order.restaurant?.phone || "-"})
            </p>
            <div className="space-y-3 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">
                Delivery Details
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p>
                    <span className="font-semibold text-gray-700">
                      Sender Address:
                    </span>{" "}
                    {order.sender_address?.address || "-"}
                  </p>
                  {order.sender_address?.geo_location && (
                    <p className="text-sm text-gray-500 ml-4">
                      📍 Lat: {order.sender_address.geo_location.lat}, Lng:{" "}
                      {order.sender_address.geo_location.lng}
                    </p>
                  )}
                </div>

                <div>
                  <p>
                    <span className="font-semibold text-gray-700">
                      Receiver Name:
                    </span>{" "}
                    {order.receiver_address?.name || "-"}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-700">
                      Receiver Address:
                    </span>{" "}
                    {order.receiver_address?.address || "-"}
                  </p>
                  {order.receiver_address?.geo_location && (
                    <p className="text-sm text-gray-500 ml-4">
                      📍 Lat: {order.receiver_address.geo_location.lat}, Lng:{" "}
                      {order.receiver_address.geo_location.lng}
                    </p>
                  )}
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
                            ₹{item.varient_price}
                          </td>
                          <td className="py-2 px-3 text-right text-gray-700">
                            {item.quantity}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-gray-800">
                            ₹{(item.varient_price * item.quantity).toFixed(2)}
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
                        ₹
                        {order.billing_detail.item_sub_total_amount?.toFixed(
                          2
                        ) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Discount</td>
                      <td className="py-2 px-3 text-right text-green-600">
                        - ₹{order.billing_detail.discount?.toFixed(2) || 0}
                      </td>
                    </tr>
                    {order.billing_detail.coupon_code && (
                      <tr className="border-b">
                        <td className="py-2 px-3 font-semibold">Coupon Code</td>
                        <td className="py-2 px-3 text-right">
                          {order.billing_detail.coupon_code}
                        </td>
                      </tr>
                    )}
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">
                        Restaurant Charge
                      </td>
                      <td className="py-2 px-3 text-right">
                        ₹
                        {order.billing_detail.restaurant_charge_amount?.toFixed(
                          2
                        ) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Platform Fee</td>
                      <td className="py-2 px-3 text-right">
                        ₹{order.billing_detail.platform_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">GST</td>
                      <td className="py-2 px-3 text-right">
                        ₹{order.billing_detail.gst_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="py-2 px-3 font-semibold">Delivery Fee</td>
                      <td className="py-2 px-3 text-right">
                        ₹{order.billing_detail.delivery_fee?.toFixed(2) || 0}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 font-bold text-gray-800 text-base">
                        Total Amount
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-green-700 text-base">
                        ₹{order.billing_detail.total_amount?.toFixed(2) || 0}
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
              <div className="grid md:grid-cols-3 gap-3 text-gray-700">
                <p>
                  <span className="font-semibold">Delivery Fee:</span> ₹
                  {order.billing_detail.delivery_fee || 0}
                </p>
                <p>
                  <span className="font-semibold">Distance Fee:</span> ₹
                  {order.billing_detail.distance_fee || 0}
                </p>
                <p>
                  <span className="font-semibold">Platform Fee:</span> ₹
                  {order.billing_detail.platform_fee || 0}
                </p>
                <p>
                  <span className="font-semibold">Discount:</span> ₹
                  {order.billing_detail.discount || 0}
                </p>
                <p>
                  <span className="font-semibold">GST Fee:</span> ₹
                  {order.billing_detail.gst_fee || 0}
                </p>
                <p>
                  <span className="font-semibold">Total:</span>{" "}
                  <span className="font-bold text-green-700">
                    ₹{order.billing_detail.total_amount || 0}
                  </span>
                </p>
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
