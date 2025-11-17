import React, { useEffect, useState } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const RestaurantPaymentSettled = () => {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [showModal, setShowModal] = useState(false);
  const [selectedOrderLog, setSelectedOrderLog] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

  const [logSearch, setLogSearch] = useState("");
  const [logPage, setLogPage] = useState(1);
  const logPerPage = 10;

  // Date filter states
  const [dateFilter, setDateFilter] = useState("all"); // day, week, month, year, custom, all
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        let body = {
          date_filter: dateFilter,
        };

        if (dateFilter === "custom") {
          if (startDate) body.start_date = startDate;
          if (endDate) body.end_date = endDate;
        } else if (dateFilter !== "all") {
          // For day, week, month, year → send both start_date & end_date
          if (startDate) body.start_date = startDate;
          if (endDate) body.end_date = endDate;
        }

        const res = await apiRequest(
          "Post",
          "/food-order/get-restaurant-success-payment-list",
          body
        );
        setRows(res.data?.data || []);
      } catch (err) {
        console.error("Failed to fetch settled payments:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [dateFilter, startDate, endDate]);

  // Filter main table
  const filteredRows = rows.filter(
    (row) =>
      row.restaurant_id?.name?.toLowerCase().includes(search.toLowerCase()) ||
      row.vendor_id?.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination main table
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredRows.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  // Open/close modal
  const openOrderLog = (row) => {
    setSelectedOrderLog(Array.isArray(row.order_log) ? row.order_log : []);
    setSelectedRestaurant(row.restaurant_id);
    setShowModal(true);
    setLogSearch("");
    setLogPage(1);
  };
  const closeModal = () => {
    setShowModal(false);
    setSelectedOrderLog([]);
    setSelectedRestaurant(null);
  };

  // Filter logs
  const filteredLogs = selectedOrderLog.filter(
    (log) =>
      log.order_id?.toString().includes(logSearch) ||
      log.invoice_id?.toString().includes(logSearch) ||
      log.payment_id?.toString().includes(logSearch)
  );
  const logTotalPages = Math.ceil(filteredLogs.length / logPerPage);
  const logStart = (logPage - 1) * logPerPage;
  const currentLogs = filteredLogs.slice(logStart, logStart + logPerPage);

  // ===== PDF Export =====
  const exportPDF = (row) => {
    const doc = new jsPDF("landscape");
    const pageWidth = doc.internal.pageSize.getWidth();
    doc.setFontSize(20);
    doc.text("Duuitt Pvt Ltd", pageWidth / 2, 15, { align: "center" });
    doc.setFontSize(14);
    doc.text("Restaurant Payout Invoice", pageWidth / 2, 25, {
      align: "center",
    });

    let y = 40;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Restaurant Details", 14, y);
    doc.setFont("helvetica", "normal");
    y += 7;
    doc.text(`Restaurant: ${row.restaurant_id?.name || "-"}`, 14, y);
    y += 7;
    doc.text(`Address: ${row.restaurant_id?.address || "-"}`, 14, y);
    y += 7;
    doc.text(`Vendor: ${row.vendor_id?.name || "-"}`, 14, y);
    y += 7;
    doc.text(
      `Email: ${row.vendor_id?.email || "-"} | Phone: ${
        row.vendor_id?.phone || "-"
      }`,
      14,
      y
    );

    const tableColumn = [
      "Payout Cycle",
      "Orders",
      "Payout Date",
      "Amount",
      "Status",
      "UTR",
      "Transaction Id",
    ];
    const tableRows = [
      [
        row.payout_cycle || "-",
        row.total_week_order || "-",
        new Date(row.payout_date).toLocaleDateString(),
        `${row.payout_amt?.toFixed(2) || "0.00"}`,
        row.status || "-",
        row.utr || "-",
        row.transaction_id || "-",
      ],
    ];

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: y + 10,
      theme: "grid",
      styles: { fontSize: 10, halign: "center" },
      headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    // Add Order Logs if exists
    if (row.order_log && row.order_log.length > 0) {
      const orderTableColumns = [
        "Order ID",
        "Invoice ID",
        "Payment ID",
        "Order Amount",
        "Refund Amt",
        "Duuitt Commission",
        "Restaurant Amt",
        "Order Status",
        "Date",
      ];
      const orderTableRows = row.order_log.map((log) => [
        log.order_id || "-",
        log.invoice_id || "-",
        log.payment_id || "-",
        `${log.food_order_details?.total_amount?.toFixed(2) ?? "0.00"}`,
        `${log.food_order_details?.refund_amt?.toFixed(2) ?? "0.00"}`,
        `${log.food_order_details?.admin_pay_amt?.toFixed(2) ?? "0.00"}`,
        `${log.food_order_details?.org_pay_amt?.toFixed(2) ?? "0.00"}`,
        (
          (log.food_order_details?.refund_status &&
          log.food_order_details?.refund_status !== "null" &&
          log.food_order_details?.refund_status !== "no_refund" &&
          log.food_order_details?.refund_status !== "not_applicable"
            ? log.food_order_details?.refund_status
            : log.food_order_details?.status) || "-"
        )
          .toString()
          .toUpperCase(),
        new Date(log.order_date).toLocaleDateString(),
      ]);

      autoTable(doc, {
        head: [orderTableColumns],
        body: orderTableRows,
        startY: doc.lastAutoTable.finalY + 10,
        theme: "grid",
        styles: { fontSize: 9, halign: "center" },
        headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [245, 245, 245] },
      });
    }

    doc.setFontSize(9);
    doc.text(
      "Generated by Duuitt System | Confidential",
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );

    doc.save(`payout_invoice_${row.restaurant_id?.name || "restaurant"}.pdf`);
  };

  // Apply Filter button
  const handleFilterSubmit = async () => {
    setLoading(true);
    try {
      let body = {
        date_filter: dateFilter,
      };

      if (dateFilter === "custom") {
        if (startDate) body.start_date = startDate;
        if (endDate) body.end_date = endDate;
      } else if (dateFilter !== "all") {
        if (startDate) body.start_date = startDate;
        if (endDate) body.end_date = endDate;
      }

      const res = await apiRequest(
        "Post",
        "/food-order/get-restaurant-success-payment-list",
        body
      );
      setRows(res.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch settled payments:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3 sm:p-4 md:p-6">
      {/* Header with Filters */}
      <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6 p-3 sm:p-4 rounded bg-gray-50">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-black">
          Restaurant Payouts (Settled Payments)
        </h2>
        <div className="flex flex-col gap-2 sm:gap-3">
          <input
            type="text"
            placeholder="Search by restaurant or vendor..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full border rounded px-3 py-2 text-xs sm:text-sm text-black focus:outline focus:ring-2 focus:ring-green-400 touch-manipulation"
          />
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-auto border rounded px-3 py-2 text-xs sm:text-sm text-black touch-manipulation"
            >
              <option value="all">All</option>
              <option value="day">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="custom">Custom</option>
            </select>
            {dateFilter === "custom" && (
              <>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full sm:w-auto border rounded px-2 sm:px-3 py-2 text-xs sm:text-sm touch-manipulation"
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full sm:w-auto border rounded px-2 sm:px-3 py-2 text-xs sm:text-sm touch-manipulation"
                />
              </>
            )}

            {dateFilter && (
              <button
                onClick={handleFilterSubmit}
                className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 active:bg-green-700 transition text-xs sm:text-sm font-medium touch-manipulation"
              >
                Apply Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="bg-white shadow-md rounded-lg p-4 sm:p-6 text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-3 sm:mt-4 text-gray-600 text-xs sm:text-sm">Loading settled payments...</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full border border-green-600 text-left">
              <thead className="bg-green-500 text-white">
                <tr>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-center text-[10px] sm:text-xs md:text-sm">#</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Restaurant</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Vendor</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Payout Cycle</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Orders</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Payout Date</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Amount</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Status</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">UTR</th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                    Transaction Id
                  </th>
                  <th className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentRows.length > 0 ? (
                  currentRows.map((row, index) => (
                    <tr key={row._id} className="odd:bg-white even:bg-gray-50 hover:bg-gray-100 transition">
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-center text-[10px] sm:text-xs md:text-sm">
                        {indexOfFirstRow + index + 1}
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {row.restaurant_id?.name}
                        <div className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 mt-0.5">
                          {row.restaurant_id?.address}
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {row.vendor_id?.name}
                        <div className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 mt-0.5">
                          {row.vendor_id?.email} <br /> {row.vendor_id?.phone}
                        </div>
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {row.payout_cycle}
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-center text-[10px] sm:text-xs md:text-sm">
                        {row.total_week_order}
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {new Date(row.payout_date).toLocaleDateString()}
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 font-semibold text-[10px] sm:text-xs md:text-sm">
                        ₹{row.payout_amt?.toFixed(2)}
                      </td>
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600">
                        <span
                          className={`px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs md:text-sm rounded ${
                            row.status.toLowerCase() === "failed"
                              ? "bg-red-100 text-red-700"
                              : row.status.toLowerCase() === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      {/* UTR */}
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {row.utr || "-"}
                      </td>

                      {/* Transaction Id */}
                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600 text-[10px] sm:text-xs md:text-sm">
                        {row.transaction_id || "-"}
                      </td>

                      <td className="p-2 sm:p-2.5 md:p-3 border border-green-600">
                        <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2">
                          <button
                            onClick={() => openOrderLog(row)}
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-green-500 text-white rounded hover:bg-green-600 active:bg-green-700 transition text-[10px] sm:text-xs touch-manipulation"
                          >
                            View Orders
                          </button>
                          <button
                            onClick={() => exportPDF(row)}
                            className="px-2 sm:px-3 py-1 sm:py-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 active:bg-blue-700 transition text-[10px] sm:text-xs touch-manipulation"
                          >
                            Download PDF
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={11}
                      className="p-4 sm:p-6 text-center text-gray-500 border border-green-600 text-xs sm:text-sm"
                    >
                      No settled payments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination for Main Table */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-4 sm:mt-6 gap-2 sm:gap-3">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 active:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition text-xs sm:text-sm touch-manipulation"
              >
                Prev
              </button>
              <span className="text-xs sm:text-sm md:text-base text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 active:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition text-xs sm:text-sm touch-manipulation"
              >
                Next
              </button>
            </div>
          )}

          {/* ===== Modal for Orders ===== */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-3 sm:p-4">
              <div className="bg-white rounded-lg shadow-lg w-full max-w-[95%] sm:max-w-[90%] md:max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-3 sm:p-4 md:p-6 border-b border-gray-200">
                  <h3 className="text-base sm:text-lg md:text-xl font-bold pr-8">
                    Orders for {selectedRestaurant?.name}
                  </h3>

                  <button
                    onClick={closeModal}
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-500 hover:text-black text-xl sm:text-2xl w-8 h-8 flex items-center justify-center touch-manipulation"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-3 sm:p-4 md:p-6">
                  {/* Search inside modal */}
                  <input
                    type="text"
                    placeholder="Search orders..."
                    value={logSearch}
                    onChange={(e) => {
                      setLogSearch(e.target.value);
                      setLogPage(1);
                    }}
                    className="mb-3 sm:mb-4 px-3 py-2 border rounded w-full text-xs sm:text-sm touch-manipulation focus:outline-none focus:ring-2 focus:ring-green-400"
                  />

                  <div className="overflow-x-auto -mx-3 sm:-mx-4 md:-mx-6 px-3 sm:px-4 md:px-6">
                    <table className="w-full border border-gray-300">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">#</th>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">Order ID</th>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">Invoice ID</th>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">Payment ID</th>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">Amount</th>
                          <th className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentLogs.length > 0 ? (
                          currentLogs.map((log, i) => (
                            <tr key={i} className="text-center hover:bg-gray-50 transition">
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">{logStart + i + 1}</td>
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">{log.order_id}</td>
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">{log.invoice_id}</td>
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">{log.payment_id}</td>
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">
                                ₹{log.food_order_details?.total_amount ?? "0.00"}
                              </td>
                              <td className="p-2 sm:p-2.5 border text-[10px] sm:text-xs md:text-sm">
                                {new Date(log.order_date).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={6}
                              className="p-4 sm:p-6 text-center text-gray-500 text-xs sm:text-sm"
                            >
                              No order logs found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination for logs */}
                  {logTotalPages > 1 && (
                    <div className="flex justify-between items-center mt-4 sm:mt-5 gap-2">
                      <button
                        onClick={() => setLogPage(logPage - 1)}
                        disabled={logPage === 1}
                        className="px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 active:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition text-xs sm:text-sm touch-manipulation"
                      >
                        Prev
                      </button>
                      <span className="text-xs sm:text-sm md:text-base text-gray-700">
                        Page {logPage} of {logTotalPages}
                      </span>
                      <button
                        onClick={() => setLogPage(logPage + 1)}
                        disabled={logPage === logTotalPages}
                        className="px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 active:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition text-xs sm:text-sm touch-manipulation"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RestaurantPaymentSettled;
