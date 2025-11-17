import React, { useState, useEffect, useRef } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

/* ================= START: GenerateWeeklyRiderBill Component ================= */
function GenerateWeeklyRiderBill() {
  // ====================== State Variables ======================
  const [week, setWeek] = useState(null);
  const [range, setRange] = useState(null);
  const [invoice, setInvoice] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedRider, setSelectedRider] = useState(null);

  const [creditPage, setCreditPage] = useState(1);
  const [debitPage, setDebitPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [creditSearch, setCreditSearch] = useState("");
  const [debitSearch, setDebitSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");

  const [selectedRidersIds, setSelectedRidersIds] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  const rowsPerPage = 10;

  // Keep the date input controlled and default to today
  const [dateInput, setDateInput] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });

  // Rider list UX: search, expand, infinite scroll
  const [riderSearch, setRiderSearch] = useState("");
  const [expandedRiderId, setExpandedRiderId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const sentinelRef = useRef(null);

  // ====================== Helper Functions ======================
  const getWeekNumber = (date) => {
    const currentDate = new Date(date);
    const firstJan = new Date(currentDate.getFullYear(), 0, 1);
    const days = Math.floor((currentDate - firstJan) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + firstJan.getDay() + 1) / 7);
  };

  const getMonday = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  };

  const getSunday = (monday) => {
    const d = new Date(monday);
    d.setDate(d.getDate() + 6);
    return d;
  };

  const paginate = (array, page, perPage) => {
    const start = (page - 1) * perPage;
    return array?.slice(start, start + perPage) || [];
  };

  const filterData = (array, search) => {
    if (!array) return [];
    if (!search) return array;
    return array.filter(
      (item) =>
        item.payment_id?.toLowerCase().includes(search.toLowerCase()) ||
        item.reason?.toLowerCase().includes(search.toLowerCase()) ||
        item.status?.toLowerCase().includes(search.toLowerCase()) ||
        item.order_id?.toLowerCase().includes(search.toLowerCase())
    );
  };

  const handleSelectRider = (id) => {
    setSelectedRidersIds((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRidersIds([]);
    } else {
      setSelectedRidersIds(invoice.map((rider) => rider.rider_id));
    }
    setSelectAll(!selectAll);
  };

  // ====================== Fetch Invoice for Selected Date ======================
  const fetchForDate = async (selectedDate) => {
    const weekNumber = getWeekNumber(selectedDate);
    setWeek(weekNumber);

    const monday = getMonday(selectedDate);
    const sunday = getSunday(monday);

    const from = new Date(monday);
    from.setHours(0, 0, 0, 0);
    const to = new Date(sunday);
    to.setHours(23, 59, 59, 999);

    setRange({ from: from.toISOString(), to: to.toISOString() });

    if (showModal) closeModal();

    setLoading(true);
    try {
      const response = await apiRequest(
        "post",
        "/orders/get-week-wise-earning-invoice",
        {
          week: weekNumber.toString(),
          from: from.toISOString(),
          to: to.toISOString(),
        }
      );
      setInvoice(response.data.data || []);
      setSelectedRidersIds([]);
      setSelectAll(false);
    } catch (error) {
      console.error("Error fetching invoice:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = async (e) => {
    const newValue = e.target.value;
    setDateInput(newValue);
    await fetchForDate(new Date(newValue));
  };

  // On mount, load current week by default
  useEffect(() => {
    fetchForDate(new Date(dateInput));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset UI helpers on data refresh
  useEffect(() => {
    setExpandedRiderId(null);
    setVisibleCount(20);
    setRiderSearch("");
  }, [week]);

  // Reset pagination and searches when expanding a different rider
  useEffect(() => {
    setOrderPage(1);
    setCreditPage(1);
    setDebitPage(1);
    setOrderSearch("");
    setCreditSearch("");
    setDebitSearch("");
  }, [expandedRiderId]);

  // Infinite scroll observer
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => prev + 20);
        }
      },
      { root: null, rootMargin: "0px", threshold: 1.0 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [sentinelRef, riderSearch, invoice]);

  // ====================== Modal Handlers ======================
  const handleView = (rider) => {
    setSelectedRider(rider);
    setShowModal(true);
    setCreditPage(1);
    setDebitPage(1);
    setOrderPage(1);
    setCreditSearch("");
    setDebitSearch("");
    setOrderSearch("");
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRider(null);
  };

  // ====================== Send Mail Handler ======================
  const sendMail = async () => {
    if (!week || selectedRidersIds.length === 0) {
      alert("Please select at least one rider and a week.");
      return;
    }

    // Close modal automatically if open
    if (showModal) closeModal();

    setLoading(true);
    try {
      await apiRequest(
        "post",
        "/orders/send-mail-week-wise-rider-earning-pdf",
        {
          week: week.toString(),
          rider_ids: selectedRidersIds,
        }
      );
      toast.success("Mail sent successfully! ✅");
    } catch (error) {
      console.error("Error sending mail:", error);
      toast.error("Failed to send mail ❌");
    } finally {
      setLoading(false);
    }
  };

  // ====================== JSX ======================
  return (
    <div className="p-3 sm:p-6 max-w-[95%] mx-auto">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-green-700 mb-4 sm:mb-6">
        Weekly Rider Bill
      </h1>

      {/* ----------------- Date & Search ----------------- */}
      <div className="mb-4 sm:mb-6">
        {/* Top Row: Date + Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full sm:w-1/2">
            <label className="font-medium whitespace-nowrap text-sm sm:text-base">
              Select a Date:
            </label>
            <input
              type="date"
              className="border p-2 rounded shadow-sm flex-1 w-full text-sm sm:text-base"
              value={dateInput}
              onChange={handleDateChange}
            />
          </div>

          <input
            type="text"
            placeholder="Search rider by name..."
            className="border p-2 rounded shadow-sm w-full sm:w-1/2 text-sm sm:text-base"
            value={riderSearch}
            onChange={(e) => setRiderSearch(e.target.value)}
          />
        </div>

        {/* Week Range Below */}
        {range && (
          <div className="mt-3 p-2 sm:p-3 bg-green-100 border border-green-300 rounded-lg font-semibold text-xs sm:text-sm">
            Week Range:{" "}
            <strong>{new Date(range.from).toLocaleDateString("en-GB")}</strong>{" "}
            → <strong>{new Date(range.to).toLocaleDateString("en-GB")}</strong>
          </div>
        )}
      </div>

      {/* ----------------- Loading Spinner ----------------- */}
      {loading && (
        <div className="flex justify-center items-center my-6 gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-green-600"></div>
          <span className="text-green-600 font-medium">Loading...</span>
        </div>
      )}

      {/* ----------------- Invoice Table ----------------- */}
      {!loading && invoice.length > 0 && (
        <div className="overflow-auto bg-white shadow-md rounded-lg border border-gray-200 max-h-[70vh]">
          <div className="overflow-x-auto">
            <table className="table-auto w-full border-collapse text-xs sm:text-sm min-w-[800px]">
              <thead className="bg-green-100 text-green-700 sticky top-0 z-10">
                <tr>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="w-4 h-4"
                    />
                  </th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">S.No</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Rider Name</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Total Earnings</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Rider Earnings</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Rider Debit</th>
                  <th className="border px-1 sm:p-2 py-1 sm:py-2">Duuitt Commission</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Total Orders</th>
                  <th className="border px-2 sm:px-4 py-1 sm:py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoice
                  .filter((r) =>
                    riderSearch
                      ? r.rider_name
                          ?.toLowerCase()
                          .includes(riderSearch.toLowerCase())
                      : true
                  )
                  .slice(0, visibleCount)
                  .map((row, index) => (
                    <>
                      <tr
                        key={row.rider_id}
                        className={`text-center transition ${
                          index % 2 === 0 ? "bg-white" : "bg-green-50"
                        }`}
                      >
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">
                          <input
                            type="checkbox"
                            checked={selectedRidersIds.includes(row.rider_id)}
                            onChange={() => handleSelectRider(row.rider_id)}
                            className="w-4 h-4"
                          />
                        </td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">{index + 1}</td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2 text-left">
                          {row.rider_name}
                        </td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">
                          {row.totalEarnings.toFixed(2)}
                        </td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">
                          {row.totalRiderEarnings.toFixed(2)}
                        </td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">
                          {row.totalRiderDebit.toFixed(2)}
                        </td>
                        <td className="border px-1 sm:p-2 py-1 sm:py-2">
                          {row.totalAdminCommission?.toFixed(2) || 0}
                        </td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">{row.totalOrders}</td>
                        <td className="border px-2 sm:px-4 py-1 sm:py-2">
                          <button
                            onClick={() =>
                              setExpandedRiderId((prev) =>
                                prev === row.rider_id ? null : row.rider_id
                              )
                            }
                            className="bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded shadow-sm text-xs sm:text-sm"
                          >
                            {expandedRiderId === row.rider_id ? "Hide" : "View"}
                          </button>
                        </td>
                      </tr>
                    {expandedRiderId === row.rider_id && (
                      <tr className="bg-white">
                        <td colSpan={9} className="border px-2 sm:px-4 py-3 sm:py-4 text-left">
                          <div className="grid grid-cols-1 gap-4 sm:gap-6">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
                              {[
                                "Total Earnings",
                                "Rider Earnings",
                                "Rider Debit",
                                "Total Orders",
                              ].map((title, idx) => {
                                const value =
                                  title === "Total Earnings"
                                    ? row.totalEarnings
                                    : title === "Rider Earnings"
                                    ? row.totalRiderEarnings
                                    : title === "Rider Debit"
                                    ? row.totalRiderDebit
                                    : row.totalOrders;
                                return (
                                  <div
                                    key={idx}
                                    className="bg-green-50 p-2 sm:p-4 rounded shadow text-center"
                                  >
                                    <h3 className="font-medium text-xs sm:text-sm">{title}</h3>
                                    <p className="text-sm sm:text-lg font-bold">
                                      {typeof value === "number"
                                        ? value.toFixed(2)
                                        : value}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 sm:gap-6">
                              <div className="overflow-x-auto">
                                <h3 className="text-base sm:text-xl font-semibold mb-2">
                                  Orders
                                </h3>
                                <input
                                  type="text"
                                  placeholder="Search Orders..."
                                  className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                                  value={orderSearch}
                                  onChange={(e) => {
                                    setOrderSearch(e.target.value);
                                    setOrderPage(1);
                                  }}
                                />
                                {filterData(row.orders, orderSearch).length >
                                0 ? (
                                  <>
                                    <div className="overflow-x-auto">
                                      <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[800px]">
                                        <thead className="bg-gray-100">
                                          <tr>
                                            <th className="border px-1 sm:px-2 py-1">
                                              S.No
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Order ID
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Total Amount
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Delivery Fee
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Distance Fee
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              GST
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Platform Fee
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Duuitt Commission
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Payment Mode
                                            </th>
                                            <th className="border px-1 sm:px-2 py-1">
                                              Status
                                            </th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {paginate(
                                            filterData(row.orders, orderSearch),
                                            orderPage,
                                            rowsPerPage
                                          ).map((order, idx) => (
                                            <tr
                                              key={order._id}
                                              className="text-center hover:bg-gray-50"
                                            >
                                              <td className="border px-1 sm:px-2 py-1">
                                                {(orderPage - 1) * rowsPerPage +
                                                  idx +
                                                  1}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1 break-all">
                                                {order.order_id}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.total_amount.toFixed(2)}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.billing_detail.delivery_fee.toFixed(
                                                  2
                                                )}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.billing_detail.distance_fee.toFixed(
                                                  2
                                                )}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.billing_detail.gst_fee.toFixed(
                                                  2
                                                )}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.billing_detail.platform_fee.toFixed(
                                                  2
                                                )}
                                              </td>
                                              <td className="border px-1 sm:p-2 py-1">
                                                {(
                                                  order.admin_commission_amount ||
                                                  0
                                                ).toFixed(2)}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.payment_mode}
                                              </td>
                                              <td className="border px-1 sm:px-2 py-1">
                                                {order.status}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                    <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                                      {Array.from({
                                        length: Math.ceil(
                                          filterData(row.orders, orderSearch)
                                            .length / rowsPerPage
                                        ),
                                      }).map((_, i) => (
                                        <button
                                          key={i}
                                          onClick={() => setOrderPage(i + 1)}
                                          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                                            orderPage === i + 1
                                              ? "bg-green-500 text-white"
                                              : "bg-gray-200"
                                          }`}
                                        >
                                          {i + 1}
                                        </button>
                                      ))}
                                    </div>
                                  </>
                                ) : (
                                  <p className="text-gray-500 text-xs sm:text-sm">
                                    No orders found.
                                  </p>
                                )}
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 sm:gap-6">
                                <div className="overflow-x-auto">
                                  <h3 className="text-base sm:text-xl font-semibold mb-2">
                                    Weekly Credit Earnings
                                  </h3>
                                  <input
                                    type="text"
                                    placeholder="Search..."
                                    className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                                    value={creditSearch}
                                    onChange={(e) => {
                                      setCreditSearch(e.target.value);
                                      setCreditPage(1);
                                    }}
                                  />
                                  {filterData(
                                    row.weeklyCreditEarning,
                                    creditSearch
                                  ).length > 0 ? (
                                    <>
                                      <div className="overflow-x-auto">
                                        <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[400px]">
                                          <thead className="bg-gray-100">
                                            <tr>
                                              <th className="border px-1 sm:px-2 py-1">
                                                S.No
                                              </th>
                                              <th className="border px-1 sm:px-2 py-1">
                                                Amount
                                              </th>
                                              <th className="border px-1 sm:px-2 py-1">
                                                Reason
                                              </th>
                                              {/* <th className="border px-2 py-1">
                                                Status
                                              </th> */}
                                              <th className="border px-1 sm:px-2 py-1">
                                                Date
                                              </th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {paginate(
                                              filterData(
                                                row.weeklyCreditEarning,
                                                creditSearch
                                              ),
                                              creditPage,
                                              rowsPerPage
                                            ).map((credit, idx) => (
                                              <tr
                                                key={credit.payment_id}
                                                className="text-center hover:bg-gray-50"
                                              >
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {(creditPage - 1) *
                                                    rowsPerPage +
                                                    idx +
                                                    1}
                                                </td>
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {credit.amount.toFixed(2)}
                                                </td>
                                                <td className="border px-1 sm:px-2 py-1 break-words">
                                                  {credit.reason}
                                                </td>
                                                {/* <td className="border px-2 py-1">
                                                  {credit.status}
                                                </td> */}
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {new Date(
                                                    credit.created_at
                                                  ).toLocaleString()}
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                      <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                                        {Array.from({
                                          length: Math.ceil(
                                            filterData(
                                              row.weeklyCreditEarning,
                                              creditSearch
                                            ).length / rowsPerPage
                                          ),
                                        }).map((_, i) => (
                                          <button
                                            key={i}
                                            onClick={() => setCreditPage(i + 1)}
                                            className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                                              creditPage === i + 1
                                                ? "bg-green-500 text-white"
                                                : "bg-gray-200"
                                            }`}
                                          >
                                            {i + 1}
                                          </button>
                                        ))}
                                      </div>
                                    </>
                                  ) : (
                                    <p className="text-gray-500 text-xs sm:text-sm">
                                      No credit earnings found.
                                    </p>
                                  )}
                                </div>
                                <div className="overflow-x-auto">
                                  <h3 className="text-base sm:text-xl font-semibold mb-2">
                                    Weekly Debit Earnings
                                  </h3>
                                  <input
                                    type="text"
                                    placeholder="Search..."
                                    className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                                    value={debitSearch}
                                    onChange={(e) => {
                                      setDebitSearch(e.target.value);
                                      setDebitPage(1);
                                    }}
                                  />
                                  {filterData(
                                    row.weeklyDebitEarning,
                                    debitSearch
                                  ).length > 0 ? (
                                    <>
                                      <div className="overflow-x-auto">
                                        <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[500px]">
                                          <thead className="bg-gray-100">
                                            <tr>
                                              <th className="border px-1 sm:px-2 py-1">
                                                S.No
                                              </th>
                                              <th className="border px-1 sm:px-2 py-1">
                                                Amount
                                              </th>
                                              <th className="border px-1 sm:p-2 py-1">
                                                Duuitt Commission
                                              </th>
                                              <th className="border px-1 sm:px-2 py-1">
                                                Reason
                                              </th>
                                              {/* <th className="border px-2 py-1">
                                                Status
                                              </th> */}
                                              <th className="border px-1 sm:px-2 py-1">
                                                Date
                                              </th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {paginate(
                                              filterData(
                                                row.weeklyDebitEarning,
                                                debitSearch
                                              ),
                                              debitPage,
                                              rowsPerPage
                                            ).map((debit, idx) => (
                                              <tr
                                                key={debit.payment_id}
                                                className="text-center hover:bg-gray-50"
                                              >
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {(debitPage - 1) * rowsPerPage +
                                                    idx +
                                                    1}
                                                </td>
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {debit.amount.toFixed(2)}
                                                </td>

                                                <td className="border px-1 sm:p-2 py-1">
                                                  {debit.admin_commission_amount?.toFixed(
                                                    2
                                                  ) || 0}
                                                </td>
                                                <td className="border px-1 sm:px-2 py-1 break-words">
                                                  {debit.reason}
                                                </td>
                                                {/* <td className="border px-2 py-1">
                                                  {debit.status}
                                                </td> */}
                                                <td className="border px-1 sm:px-2 py-1">
                                                  {new Date(
                                                    debit.timestamp ||
                                                      debit.created_at
                                                  ).toLocaleString()}
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                      <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                                        {Array.from({
                                          length: Math.ceil(
                                            filterData(
                                              row.weeklyDebitEarning,
                                              debitSearch
                                            ).length / rowsPerPage
                                          ),
                                        }).map((_, i) => (
                                          <button
                                            key={i}
                                            onClick={() => setDebitPage(i + 1)}
                                            className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                                              debitPage === i + 1
                                                ? "bg-green-500 text-white"
                                                : "bg-gray-200"
                                            }`}
                                          >
                                            {i + 1}
                                          </button>
                                        ))}
                                      </div>
                                    </>
                                  ) : (
                                    <p className="text-gray-500 text-xs sm:text-sm">
                                      No debit earnings found.
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
            </tbody>
            </table>
          </div>
          <div ref={sentinelRef} className="py-3 text-center text-gray-400">
            {invoice.filter((r) =>
              riderSearch
                ? r.rider_name
                    ?.toLowerCase()
                    .includes(riderSearch.toLowerCase())
                : true
            ).length > visibleCount && (
              <span className="text-sm">Loading more…</span>
            )}
          </div>
          <div className="mt-2 px-2 sm:px-4 pb-4 flex justify-end">
            <button
              onClick={sendMail}
              className="bg-blue-500 hover:bg-blue-600 text-white px-3 sm:px-4 py-2 rounded shadow text-sm sm:text-base w-full sm:w-auto"
            >
              Send Mail PDF
            </button>
          </div>
        </div>
      )}

      {!loading && invoice.length === 0 && week && (
        <p className="text-center text-gray-500 mt-4 sm:mt-6 text-sm sm:text-base">
          No data found for this week.
        </p>
      )}

      {/* ----------------- Rider Modal ----------------- */}
      {showModal && selectedRider && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-4 sm:pt-16 z-50 px-2 sm:px-4 py-4">
          <div className="bg-white p-3 sm:p-6 w-full max-w-7xl rounded-lg shadow-lg overflow-y-auto max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
              <h2 className="text-lg sm:text-2xl font-bold">
                {selectedRider.rider_name} - Week {selectedRider.week}
              </h2>
              <button
                onClick={closeModal}
                className="bg-red-500 hover:bg-red-600 text-white px-3 sm:px-4 py-2 rounded text-sm sm:text-base w-full sm:w-auto"
              >
                Close
              </button>
            </div>

            {/* Rider Summary Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
              {[
                "Total Earnings",
                "Rider Earnings",
                "Rider Debit",
                "Total Orders",
              ].map((title, idx) => {
                const value =
                  title === "Total Earnings"
                    ? selectedRider.totalEarnings
                    : title === "Rider Earnings"
                    ? selectedRider.totalRiderEarnings
                    : title === "Rider Debit"
                    ? selectedRider.totalRiderDebit
                    : selectedRider.totalOrders;

                return (
                  <div
                    key={idx}
                    className="bg-green-50 p-2 sm:p-4 rounded shadow text-center"
                  >
                    <h3 className="font-medium text-xs sm:text-sm">{title}</h3>
                    <p className="text-sm sm:text-lg font-bold">
                      {typeof value === "number" ? value.toFixed(2) : value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto mb-4 sm:mb-6">
              <h3 className="text-base sm:text-xl font-semibold mb-2">Orders</h3>
              <input
                type="text"
                placeholder="Search Orders..."
                className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                value={orderSearch}
                onChange={(e) => {
                  setOrderSearch(e.target.value);
                  setOrderPage(1);
                }}
              />
              {filterData(selectedRider.orders, orderSearch).length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[700px]">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border px-1 sm:px-2 py-1">S.No</th>
                          <th className="border px-1 sm:px-2 py-1">Order ID</th>
                          <th className="border px-1 sm:px-2 py-1">Total Amount</th>
                          <th className="border px-1 sm:px-2 py-1">Delivery Fee</th>
                          <th className="border px-1 sm:px-2 py-1">Distance Fee</th>
                          <th className="border px-1 sm:px-2 py-1">GST</th>
                          <th className="border px-1 sm:px-2 py-1">Platform Fee</th>

                          <th className="border px-1 sm:px-2 py-1">Payment Mode</th>
                          <th className="border px-1 sm:px-2 py-1">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginate(
                          filterData(selectedRider.orders, orderSearch),
                          orderPage,
                          rowsPerPage
                        ).map((order, idx) => (
                          <tr
                            key={order._id}
                            className="text-center hover:bg-gray-50"
                          >
                            <td className="border px-1 sm:px-2 py-1">
                              {(orderPage - 1) * rowsPerPage + idx + 1}
                            </td>
                            <td className="border px-1 sm:px-2 py-1 break-all">{order.order_id}</td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.total_amount.toFixed(2)}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.billing_detail.delivery_fee.toFixed(2)}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.billing_detail.distance_fee.toFixed(2)}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.billing_detail.gst_fee.toFixed(2)}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.billing_detail.platform_fee.toFixed(2)}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">
                              {order.payment_mode}
                            </td>
                            <td className="border px-1 sm:px-2 py-1">{order.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                    {Array.from({
                      length: Math.ceil(
                        filterData(selectedRider.orders, orderSearch).length /
                          rowsPerPage
                      ),
                    }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setOrderPage(i + 1)}
                        className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                          orderPage === i + 1
                            ? "bg-green-500 text-white"
                            : "bg-gray-200"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-center text-gray-500 text-xs sm:text-sm">No orders found.</p>
              )}
            </div>

            {/* Credit & Debit Tables */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 sm:gap-6">
              {/* Credit */}
              <div className="overflow-x-auto">
                <h3 className="text-base sm:text-xl font-semibold mb-2">
                  Weekly Credit Earnings
                </h3>
                <input
                  type="text"
                  placeholder="Search..."
                  className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                  value={creditSearch}
                  onChange={(e) => {
                    setCreditSearch(e.target.value);
                    setCreditPage(1);
                  }}
                />
                {filterData(selectedRider.weeklyCreditEarning, creditSearch)
                  .length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[400px]">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="border px-1 sm:px-2 py-1">S.No</th>
                            <th className="border px-1 sm:px-2 py-1">Amount</th>
                            {/* <th className="border px-2 py-1">Payment ID</th> */}
                            <th className="border px-1 sm:px-2 py-1">Reason</th>
                            <th className="border px-1 sm:px-2 py-1">Status</th>
                            <th className="border px-1 sm:px-2 py-1">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginate(
                            filterData(
                              selectedRider.weeklyCreditEarning,
                              creditSearch
                            ),
                            creditPage,
                            rowsPerPage
                          ).map((credit, idx) => (
                            <tr
                              key={credit.payment_id}
                              className="text-center hover:bg-gray-50"
                            >
                              <td className="border px-1 sm:px-2 py-1">
                                {(creditPage - 1) * rowsPerPage + idx + 1}
                              </td>
                              <td className="border px-1 sm:px-2 py-1">
                                {credit.amount.toFixed(2)}
                              </td>
                              {/* <td className="border px-2 py-1">
                                {credit.payment_id}
                              </td> */}
                              <td className="border px-1 sm:px-2 py-1 break-words">
                                {credit.reason}
                              </td>
                              <td className="border px-1 sm:px-2 py-1">
                                {credit.status}
                              </td>
                              <td className="border px-1 sm:px-2 py-1">
                                {new Date(credit.created_at).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                      {Array.from({
                        length: Math.ceil(
                          filterData(
                            selectedRider.weeklyCreditEarning,
                            creditSearch
                          ).length / rowsPerPage
                        ),
                      }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCreditPage(i + 1)}
                          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                            creditPage === i + 1
                              ? "bg-green-500 text-white"
                              : "bg-gray-200"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-center text-gray-500 text-xs sm:text-sm">
                    No credit earnings found.
                  </p>
                )}
              </div>

              {/* Debit */}
              <div className="overflow-x-auto">
                <h3 className="text-base sm:text-xl font-semibold mb-2">
                  Weekly Debit Earnings
                </h3>
                <input
                  type="text"
                  placeholder="Search..."
                  className="border px-2 py-1 mb-2 w-full rounded text-xs sm:text-sm"
                  value={debitSearch}
                  onChange={(e) => {
                    setDebitSearch(e.target.value);
                    setDebitPage(1);
                  }}
                />
                {filterData(selectedRider.weeklyDebitEarning, debitSearch)
                  .length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="table-auto w-full border border-gray-200 text-[10px] sm:text-xs min-w-[500px]">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="border px-1 sm:px-2 py-1">S.No</th>
                            <th className="border px-1 sm:px-2 py-1">Amount</th>
                            <th className="border px-1 sm:px-2 py-1">
                              Duuitt commission
                            </th>
                            <th className="border px-1 sm:px-2 py-1">Reason</th>
                            {/* <th className="border px-2 py-1">Status</th> */}
                            <th className="border px-1 sm:px-2 py-1">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {paginate(
                            filterData(
                              selectedRider.weeklyDebitEarning,
                              debitSearch
                            ),
                            debitPage,
                            rowsPerPage
                          ).map((debit, idx) => (
                            <tr
                              key={debit.payment_id}
                              className="text-center hover:bg-gray-50"
                            >
                              <td className="border px-1 sm:px-2 py-1">
                                {(debitPage - 1) * rowsPerPage + idx + 1}
                              </td>
                              <td className="border px-1 sm:px-2 py-1">
                                {debit.amount.toFixed(2)}
                              </td>
                              <td className="border px-1 sm:px-2 py-1">
                                {debit.admin_commission_amount?.toFixed(2) || 0}
                              </td>
                              <td className="border px-1 sm:px-2 py-1 break-words">{debit.reason}</td>
                              {/* <td className="border px-2 py-1">{debit.status}</td> */}
                              <td className="border px-1 sm:px-2 py-1">
                                {new Date(
                                  debit.timestamp || debit.created_at
                                ).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination Controls */}
                    <div className="flex flex-wrap justify-center mt-2 gap-1 sm:gap-2">
                      {Array.from({
                        length: Math.ceil(
                          filterData(
                            selectedRider.weeklyDebitEarning,
                            debitSearch
                          ).length / rowsPerPage
                        ),
                      }).map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setDebitPage(i + 1)}
                          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
                            debitPage === i + 1
                              ? "bg-green-500 text-white"
                              : "bg-gray-200"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-center text-gray-500 text-xs sm:text-sm">
                    No debit earnings found.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
/* ================= END: GenerateWeeklyRiderBill Component. ================= */

export default GenerateWeeklyRiderBill;
