import React, { useState, useEffect } from "react";
import apiRequest from "../../lib/utils/apiInstance";
import { toast } from "react-toastify";

function OverallRiderReport() {
  const [filterType, setFilterType] = useState("daily");
  const [date, setDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const [expandedRider, setExpandedRider] = useState(null);

  // --- New states for search & pagination ---
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // number of rows per page

  // Current date in yyyy-mm-dd format
  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async () => {
    try {
      setLoading(true);

      let payload = { filterType };

      if (filterType === "daily") {
        payload.date = date || today; // use selected date or default today
      } else if (
        filterType === "weekly" ||
        filterType === "monthly" ||
        filterType === "yearly"
      ) {
        payload.date = date || today; // backend may calculate range based on this
      } else if (filterType === "custom") {
        if (!startDate || !endDate) {
          toast.error("Please select start and end dates for custom filter");
          setLoading(false);
          return;
        }
        payload.startDate = startDate;
        payload.endDate = endDate;
      }

      const response = await apiRequest(
        "post",
        "/orders/rider-daily-activity-report",
        payload
      );

      if (response.data?.statusCode === 200) {
        setReport(response.data.data);
        setCurrentPage(1); // reset page when new data comes
      } else {
        toast.error(response.data?.message || "Failed to fetch report");
      }
    } catch (error) {
      toast.error("Something went wrong while fetching the report");
    } finally {
      setLoading(false);
    }
  };

  const toggleRiderView = (riderId) => {
    setExpandedRider((prev) => (prev === riderId ? null : riderId));
  };

  // ---------- START FIX ----------
  // Always keep today's date for "daily" and auto-fetch on first load
  useEffect(() => {
    if (filterType === "daily" && !date) {
      setDate(today);
    }
  }, [filterType, date, today]);

  useEffect(() => {
    handleSubmit(); // fetch report on first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // ---------- END FIX ----------

  // --- Filtering based on search ---
  const filteredRiders =
    report?.riderReports?.filter((r) => {
      const q = searchQuery.toLowerCase();

      const name = (r.rider?.name || "").toLowerCase();
      const email = (r.rider?.email || "").toLowerCase();
      const phone = String(r.rider?.phone || "").toLowerCase(); // convert to string

      return name.includes(q) || email.includes(q) || phone.includes(q);
    }) || [];

  // --- Pagination ---
  const totalPages = Math.ceil(filteredRiders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentRiders = filteredRiders.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <div className="p-3 sm:p-4 bg-white rounded shadow-md">
      <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-green-700">
        Overall Rider <br className="sm:hidden" />
        <span className="text-xs sm:text-sm font-normal">(Ride & Parcel) Report</span>
      </h2>

      {/* Filter Controls */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 md:p-4 shadow-sm mb-3 sm:mb-4">
        <div className="flex flex-col md:flex-row md:items-center gap-2 sm:gap-3">
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setDate("");
              setStartDate("");
              setEndDate("");
            }}
            className="border rounded px-3 sm:px-5 py-2 sm:py-5 text-sm sm:text-base w-full md:w-auto"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="custom">Custom</option>
          </select>

          {filterType !== "custom" && (
            <input
              type="date"
              value={date || today} // use state, fallback to today
              onChange={(e) => setDate(e.target.value)}
              className="border rounded px-2 py-1 text-sm sm:text-base w-full md:w-auto"
            />
          )}

          {filterType === "custom" && (
            <>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border rounded px-2 py-1 text-sm sm:text-base w-full md:w-auto"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border rounded px-2 py-1 text-sm sm:text-base w-full md:w-auto"
              />
            </>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 sm:py-1 rounded hover:bg-blue-700 disabled:opacity-50 text-sm sm:text-base w-full md:w-auto"
          >
            {loading ? "Loading..." : "Search"}
          </button>
        </div>

        {/* Week Range Below */}
        {report && (
          <div className="mt-3 p-2 sm:p-3 bg-green-100 border border-green-300 rounded-lg font-semibold text-xs sm:text-sm">
            Search Date Range:{" "}
            <strong>
              {new Date(report.dateRange.start).toLocaleDateString("en-GB")}
            </strong>{" "}
            →{" "}
            <strong>
              {new Date(report.dateRange.end).toLocaleDateString("en-GB")}
            </strong>
          </div>
        )}
      </div>

      {/* Search bar */}
      {report?.riderReports?.length > 0 && (
        <div className="mb-3 flex justify-between items-center">
          <input
            type="text"
            placeholder="Search rider by name, email, phone..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // reset to first page on search
            }}
            className="border px-3 py-1 rounded w-full sm:w-1/3 text-sm"
          />
        </div>
      )}

      {/* Riders Table */}
      {currentRiders.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 text-xs sm:text-sm min-w-[800px]">
              <thead className="bg-green-100 text-green-700">
                <tr>
                  <th className="border p-1 sm:p-2">S.No</th>
                  <th className="border p-1 sm:p-2">Rider Name</th>
                  <th className="border p-1 sm:p-2">Email</th>
                  <th className="border p-1 sm:p-2">Phone</th>
                  <th className="border p-1 sm:p-2">Total Earnings</th>
                  <th className="border p-1 sm:p-2">Rider Earnings</th>
                  <th className="border p-1 sm:p-2">Rider Debit</th>
                  <th className="border p-1 sm:p-2">Duuitt Commission</th>
                  <th className="border p-1 sm:p-2">Total Orders</th>
                  <th className="border p-1 sm:p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentRiders.map((r, idx) => (
                  <React.Fragment key={idx}>
                    <tr className="hover:bg-gray-100">
                      <td className="border p-1 sm:p-2">{startIndex + idx + 1}</td>
                      <td className="border p-1 sm:p-2 font-semibold">{r.rider.name}</td>
                      <td className="border p-1 sm:p-2 break-all">{r.rider.email}</td>
                      <td className="border p-1 sm:p-2">{r.rider.phone}</td>
                      <td className="border p-1 sm:p-2">{r.totalEarnings}</td>
                      <td className="border p-1 sm:p-2">
                        {r.wallet.totalRiderEarnings.toFixed(2)}
                      </td>
                      <td className="border p-1 sm:p-2">
                        {r.wallet.totalRiderDebit.toFixed(2)}
                      </td>
                      <td className="border p-1 sm:p-2">
                        {r.wallet.totalAdminCommission?.toFixed(2) || 0}
                      </td>
                      <td className="border p-1 sm:p-2">{r.totalOrders}</td>
                      <td className="border p-1 sm:p-2 text-center">
                        <button
                          onClick={() => toggleRiderView(r.rider._id)}
                          className="bg-green-600 text-white px-2 sm:px-3 py-1 rounded hover:bg-green-700 text-xs sm:text-sm"
                        >
                          {expandedRider === r.rider._id ? "Hide" : "View"}
                        </button>
                      </td>
                    </tr>

                  {/* Expanded Details */}
                  {expandedRider === r.rider._id && (
                    <tr>
                      <td colSpan={10} className="border p-2 sm:p-3 bg-gray-50">
                        {/* Orders Table */}
                        <h4 className="font-semibold mb-2 text-green-700 text-sm sm:text-base">
                          Orders
                        </h4>
                        <input
                          type="text"
                          placeholder="Search order by ID, amount, fee..."
                          value={r.orderSearchQuery || ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            setReport((prev) => ({
                              ...prev,
                              riderReports: prev.riderReports.map((rr) =>
                                rr.rider._id === r.rider._id
                                  ? {
                                      ...rr,
                                      orderSearchQuery: value,
                                      orderPage: 1,
                                    } // reset to page 1
                                  : rr
                              ),
                            }));
                          }}
                          className="border px-2 py-1 rounded mb-2 w-full sm:w-1/3 text-xs sm:text-sm"
                        />
                        <div className="overflow-x-auto mb-4">
                          {(() => {
                            const itemsPerPage = 5;
                            const filteredOrders = r.orders.filter((o) => {
                              const q = (
                                r.orderSearchQuery || ""
                              ).toLowerCase();
                              return (
                                o.order_id.toLowerCase().includes(q) ||
                                String(o.total_amount).includes(q) ||
                                String(o.billing_detail.delivery_fee).includes(
                                  q
                                ) ||
                                String(o.billing_detail.distance_fee).includes(
                                  q
                                ) ||
                                String(o.billing_detail.gst_fee).includes(q) ||
                                String(o.billing_detail.platform_fee).includes(
                                  q
                                )
                              );
                            });
                            const page = r.orderPage || 1;
                            const totalPages = Math.ceil(
                              filteredOrders.length / itemsPerPage
                            );
                            const visibleOrders = filteredOrders.slice(
                              (page - 1) * itemsPerPage,
                              page * itemsPerPage
                            );

                            return (
                              <>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse border border-gray-300 text-[10px] sm:text-xs min-w-[600px]">
                                    <thead className="bg-gray-100 text-green-700">
                                      <tr>
                                        <th className="border p-1 sm:p-2">S.No.</th>
                                        <th className="border p-1 sm:p-2">Order ID</th>
                                        <th className="border p-1 sm:p-2">
                                          Total Amount
                                        </th>
                                        <th className="border p-1 sm:p-2">
                                          Delivery Fee
                                        </th>
                                        <th className="border p-1 sm:p-2">
                                          Distance Fee
                                        </th>
                                        <th className="border p-1 sm:p-2">GST</th>
                                        <th className="border p-1 sm:p-2">
                                          Platform Fee
                                        </th>
                                        <th className="border p-1 sm:p-2">
                                          Duuitt Commission
                                        </th>
                                        <th className="border p-1 sm:p-2">Order Date</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {visibleOrders.map((o, i) => (
                                        <tr key={i}>
                                          <td className="border p-1 sm:p-2">{i + 1}</td>
                                          <td className="border p-1 sm:p-2 break-all">
                                            {o.order_id}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.total_amount}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.billing_detail.delivery_fee}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.billing_detail.distance_fee}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.billing_detail.gst_fee.toFixed(2)}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.billing_detail.platform_fee}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {o.admin_commission_amount}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {new Date(
                                              o.createdAt
                                            ).toLocaleDateString("en-IN", {
                                              year: "numeric",
                                              month: "short",
                                              day: "2-digit",
                                            })}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {/* Pagination Controls */}
                                {totalPages > 1 && (
                                  <div className="flex flex-col sm:flex-row justify-between items-center mt-2 gap-2">
                                    <span className="text-xs sm:text-sm">
                                      Page {page} of {totalPages}
                                    </span>
                                    <div className="space-x-2">
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      orderPage: Math.max(
                                                        (rr.orderPage || 1) - 1,
                                                        1
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === 1}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Prev
                                      </button>
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      orderPage: Math.min(
                                                        (rr.orderPage || 1) + 1,
                                                        totalPages
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === totalPages}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Next
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>

                        <hr></hr>

                        {/* Credit Table */}
                        <h4 className="font-semibold mb-2 text-green-700 text-sm sm:text-base">
                          Weekly Credit Earnings
                        </h4>
                        <input
                          type="text"
                          placeholder="Search credit by amount, reason, status..."
                          value={r.creditSearchQuery || ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            setReport((prev) => ({
                              ...prev,
                              riderReports: prev.riderReports.map((rr) =>
                                rr.rider._id === r.rider._id
                                  ? {
                                      ...rr,
                                      creditSearchQuery: value,
                                      creditPage: 1,
                                    }
                                  : rr
                              ),
                            }));
                          }}
                          className="border px-2 py-1 rounded mb-2 w-full sm:w-1/3 text-xs sm:text-sm"
                        />
                        <div className="overflow-x-auto mb-4">
                          {(() => {
                            const itemsPerPage = 5;
                            const filteredCredit =
                              r.wallet.creditEarning.filter((c) => {
                                const q = (
                                  r.creditSearchQuery || ""
                                ).toLowerCase();
                                return (
                                  String(c.amount).includes(q) ||
                                  (c.reason || "").toLowerCase().includes(q) ||
                                  (c.status || "").toLowerCase().includes(q)
                                );
                              });
                            const page = r.creditPage || 1;
                            const totalPages = Math.ceil(
                              filteredCredit.length / itemsPerPage
                            );
                            const visibleCredit = filteredCredit.slice(
                              (page - 1) * itemsPerPage,
                              page * itemsPerPage
                            );

                            return (
                              <>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse border border-gray-300 text-[10px] sm:text-xs min-w-[300px]">
                                    <thead className="bg-gray-100 text-green-700">
                                      <tr>
                                        <th className="border p-1 sm:p-2">S.No.</th>
                                        <th className="border p-1 sm:p-2">Amount</th>
                                        <th className="border p-1 sm:p-2">Reason</th>
                                        {/* <th className="border p-2">Status</th> */}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {visibleCredit.map((c, i) => (
                                        <tr key={i}>
                                          <td className="border p-1 sm:p-2">{i + 1}</td>
                                          <td className="border p-1 sm:p-2">
                                            {c.amount.toFixed(2)}
                                          </td>
                                          <td className="border p-1 sm:p-2 break-words">
                                            {c.reason}
                                          </td>
                                          {/* <td className="border p-2">
                                            {c.status}
                                          </td> */}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {totalPages > 1 && (
                                  <div className="flex flex-col sm:flex-row justify-between items-center mt-2 gap-2">
                                    <span className="text-xs sm:text-sm">
                                      Page {page} of {totalPages}
                                    </span>
                                    <div className="space-x-2">
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      creditPage: Math.max(
                                                        (rr.creditPage || 1) -
                                                          1,
                                                        1
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === 1}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Prev
                                      </button>
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      creditPage: Math.min(
                                                        (rr.creditPage || 1) +
                                                          1,
                                                        totalPages
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === totalPages}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Next
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                        <hr></hr>
                        {/* Debit Table */}
                        <h4 className="font-semibold mb-2 text-green-700 text-sm sm:text-base">
                          Weekly Debit Earnings
                        </h4>
                        <input
                          type="text"
                          placeholder="Search debit by amount, reason, status..."
                          value={r.debitSearchQuery || ""}
                          onChange={(e) => {
                            const value = e.target.value;
                            setReport((prev) => ({
                              ...prev,
                              riderReports: prev.riderReports.map((rr) =>
                                rr.rider._id === r.rider._id
                                  ? {
                                      ...rr,
                                      debitSearchQuery: value,
                                      debitPage: 1,
                                    }
                                  : rr
                              ),
                            }));
                          }}
                          className="border px-2 py-1 rounded mb-2 w-full sm:w-1/3 text-xs sm:text-sm"
                        />
                        <div className="overflow-x-auto">
                          {(() => {
                            const itemsPerPage = 5;
                            const filteredDebit = r.wallet.debitEarning.filter(
                              (d) => {
                                const q = (
                                  r.debitSearchQuery || ""
                                ).toLowerCase();
                                return (
                                  String(d.amount).includes(q) ||
                                  (d.reason || "").toLowerCase().includes(q) ||
                                  (d.status || "").toLowerCase().includes(q)
                                );
                              }
                            );
                            const page = r.debitPage || 1;
                            const totalPages = Math.ceil(
                              filteredDebit.length / itemsPerPage
                            );
                            const visibleDebit = filteredDebit.slice(
                              (page - 1) * itemsPerPage,
                              page * itemsPerPage
                            );

                            return (
                              <>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse border border-gray-300 text-[10px] sm:text-xs min-w-[400px]">
                                    <thead className="bg-gray-100 text-green-700">
                                      <tr>
                                        <th className="border p-1 sm:p-2">S.No.</th>
                                        <th className="border p-1 sm:p-2">Amount</th>

                                        <th className="border p-1 sm:p-2">
                                          Duuitt Commission
                                        </th>
                                        <th className="border p-1 sm:p-2">Reason</th>
                                        {/* <th className="border p-2">Status</th> */}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {visibleDebit.map((d, i) => (
                                        <tr key={i}>
                                          <td className="border p-1 sm:p-2">{i + 1}</td>
                                          <td className="border p-1 sm:p-2">
                                            {d.amount.toFixed(2)}
                                          </td>
                                          <td className="border p-1 sm:p-2">
                                            {d.admin_commission_amount?.toFixed(
                                              2
                                            ) || 0}
                                          </td>
                                          <td className="border p-1 sm:p-2 break-words">
                                            {d.reason}
                                          </td>
                                          {/* <td className="border p-2">
                                            {d.status}
                                          </td> */}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                {totalPages > 1 && (
                                  <div className="flex flex-col sm:flex-row justify-between items-center mt-2 gap-2">
                                    <span className="text-xs sm:text-sm">
                                      Page {page} of {totalPages}
                                    </span>
                                    <div className="space-x-2">
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      debitPage: Math.max(
                                                        (rr.debitPage || 1) - 1,
                                                        1
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === 1}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Prev
                                      </button>
                                      <button
                                        onClick={() =>
                                          setReport((prev) => ({
                                            ...prev,
                                            riderReports: prev.riderReports.map(
                                              (rr) =>
                                                rr.rider._id === r.rider._id
                                                  ? {
                                                      ...rr,
                                                      debitPage: Math.min(
                                                        (rr.debitPage || 1) + 1,
                                                        totalPages
                                                      ),
                                                    }
                                                  : rr
                                            ),
                                          }))
                                        }
                                        disabled={page === totalPages}
                                        className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
                                      >
                                        Next
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center mt-3 gap-2">
            <span className="text-xs sm:text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <div className="space-x-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
              >
                Prev
              </button>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-2 sm:px-3 py-1 border rounded disabled:opacity-50 text-xs sm:text-sm"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-xs sm:text-sm min-w-[600px]">
            <thead className="bg-green-100 text-green-700">
              <tr>
                <th className="border p-1 sm:p-2">Rider Name</th>
                <th className="border p-1 sm:p-2">Email</th>
                <th className="border p-1 sm:p-2">Phone</th>
                <th className="border p-1 sm:p-2">Total Earnings</th>
                <th className="border p-1 sm:p-2">Rider Earnings</th>
                <th className="border p-1 sm:p-2">Rider Debit</th>
                <th className="border p-1 sm:p-2">Duuitt Commission</th>
                <th className="border p-1 sm:p-2">Total Orders</th>
                <th className="border p-1 sm:p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {report?.riderReports?.length === 0 && (
                <tr>
                  <td colSpan={9} className="border p-2 sm:p-3 text-center text-xs sm:text-sm">
                    No riders found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default OverallRiderReport;
