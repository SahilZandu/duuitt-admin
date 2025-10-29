import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import apiRequest from "../../../lib/utils/apiInstance";
import { ArrowLeft, Download, Filter, Search } from "lucide-react";

const WalletDetails = () => {
  const { riderId } = useParams();
  const navigate = useNavigate();
  const [walletData, setWalletData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    if (riderId) {
      fetchWalletData();
    }
  }, [riderId]);

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", `/riders?limit=1000`);
      if (response.data && response.data.data) {
        const riders = response.data.data.riders || [];
        const rider = riders.find((r) => r._id === riderId);
        if (rider) {
          setWalletData(rider);
        } else {
          setError("Rider not found.");
        }
      }
    } catch (err) {
      setError("Failed to fetch wallet data.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading wallet details...</p>
        </div>
      </div>
    );
  }

  if (error || !walletData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️</div>
          <p className="text-gray-600 mb-4">
            {error || "Wallet data not found"}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const wallet = walletData?.wallet || {};
  const transaction_history = wallet?.transaction_history || [];
  const earning_transaction_history = wallet?.earning_transaction_history || [];

  const allTransactions = [
    ...transaction_history.map((tx) => ({ ...tx, source: "wallet" })),
    ...earning_transaction_history.map((tx) => ({ ...tx, source: "earning" })),
  ].sort(
    (a, b) =>
      new Date(b.timestamp || b.created_at) -
      new Date(a.timestamp || a.created_at)
  );

  const totalAdminCommission = allTransactions.reduce((total, tx) => {
    return total + (tx.admin_commission_amount || 0);
  }, 0);

  const dayWiseData = allTransactions.reduce((acc, tx) => {
    const date = new Date(tx.timestamp || tx.created_at).toDateString();
    if (!acc[date]) {
      acc[date] = { adminCommission: 0, riderEarnings: 0 };
    }
    acc[date].adminCommission += tx.admin_commission_amount || 0;
    if (tx.type === "credit-earning" && tx.amount > 0) {
      acc[date].riderEarnings += tx.amount || 0;
    }
    return acc;
  }, {});

  const dayWiseDataArray = Object.entries(dayWiseData)
    .map(([date, data]) => ({
      date,
      adminCommission: data.adminCommission,
      riderEarnings: data.riderEarnings,
      total: data.adminCommission + data.riderEarnings,
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredTransactions = allTransactions.filter((transaction) => {
    const matchesSearch =
      transaction.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.payment_id
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.type?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterType === "all" ||
      transaction.type?.toLowerCase().includes(filterType.toLowerCase());

    return matchesSearch && matchesFilter;
  });

  const columns = [
    {
      name: "Date & Time",
      selector: (row) =>
        new Date(row.timestamp || row.created_at).toLocaleString(),
      sortable: true,
      grow: 1.5,
    },
    {
      name: "Type",
      cell: (row) => {
        const typeColors = {
          credit: "bg-green-100 text-green-800",
          debit: "bg-red-100 text-red-800",
          "credit-earning": "bg-blue-100 text-blue-800",
          recharge: "bg-purple-100 text-purple-800",
        };

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              typeColors[row.type] || "bg-gray-100 text-gray-800"
            }`}
          >
            {row.type?.replace("-", " ").toUpperCase()}
          </span>
        );
      },
      grow: 1,
    },
    {
      name: "Amount",
      cell: (row) => (
        <span
          className={`font-semibold text-sm whitespace-nowrap ${
            row.type === "credit" || row.type === "credit-earning"
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          {row.type === "credit" || row.type === "credit-earning" ? "+" : "-"}₹
          {row.amount?.toFixed(2)}
        </span>
      ),
      sortable: true,
      grow: 1,
    },
    {
      name: "Status",
      cell: (row) => {
        const statusColors = {
          completed: "bg-green-100 text-green-800",
          pending: "bg-yellow-100 text-yellow-800",
          failed: "bg-red-100 text-red-800",
          recharge: "bg-blue-100 text-blue-800",
        };

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
              statusColors[row.status] || "bg-gray-100 text-gray-800"
            }`}
          >
            {row.status?.toUpperCase()}
          </span>
        );
      },
      grow: 0.8,
    },
    {
      name: "Reason",
      cell: (row) => (
        <div className="w-full overflow-hidden">
          <p
            className="text-xs sm:text-sm text-gray-700 truncate"
            title={row.reason}
          >
            {row.reason}
          </p>
        </div>
      ),
      grow: 2,
    },
    {
      name: "Payment ID",
      cell: (row) => (
        <div className="w-full overflow-hidden">
          <p
            className="text-xs text-gray-500 font-mono truncate"
            title={row.payment_id}
          >
            {row.payment_id}
          </p>
        </div>
      ),
      grow: 1.5,
    },
    {
      name: "Admin Commission",
      cell: (row) =>
        row.admin_commission_amount ? (
          <span className="text-orange-600 font-medium text-sm whitespace-nowrap">
            ₹{row.admin_commission_amount.toFixed(2)}
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        ),
      grow: 1.2,
      right: true,
    },
  ];

  const exportToCSV = () => {
    const csvContent = [
      [
        "Date",
        "Type",
        "Amount",
        "Status",
        "Reason",
        "Payment ID",
        "Admin Commission",
      ],
      ...filteredTransactions.map((tx) => [
        new Date(tx.timestamp || tx.created_at).toLocaleString(),
        tx.type,
        tx.amount,
        tx.status,
        tx.reason,
        tx.payment_id,
        tx.admin_commission_amount || "",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const summaryData = [
      ["Wallet Summary"],
      ["Current Balance", wallet.balance?.toFixed(2)],
      ["Total Earnings", wallet.total_earnings?.toFixed(2)],
      ["Today's Earnings", wallet.total_earnings_today?.toFixed(2)],
      ["Free Rides Used", wallet.free_rides_used || 0],
      ["Total Admin Commission", totalAdminCommission.toFixed(2)],
      ["Total Transactions", allTransactions.length],
      [""],
      ["Day-wise Commission & Earnings"],
      ["Date", "Admin Commission", "Rider Earnings", "Total"],
      ...dayWiseDataArray.map((item) => [
        item.date,
        item.adminCommission.toFixed(2),
        item.riderEarnings.toFixed(2),
        item.total.toFixed(2),
      ]),
      [""],
      ["Transaction History"],
    ]
      .map((row) => row.join(","))
      .join("\n");

    const fullCsvContent = summaryData + "\n" + csvContent;
    const blob = new Blob([fullCsvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wallet_transactions_${walletData.name || "rider"}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Wallet Details - {walletData.name}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Phone: {walletData.phone} | Current Balance:{" "}
                <span className="font-semibold text-green-600">
                  ₹{wallet.balance?.toFixed(2)}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors shadow-sm"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* Wallet Summary */}
        <div className="p-6 bg-white rounded-lg shadow-sm mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Wallet Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Current Balance
              </div>
              <div className="text-2xl font-bold text-green-600">
                ₹{wallet.balance?.toFixed(2)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Total Earnings
              </div>
              <div className="text-xl font-semibold text-blue-600">
                ₹{wallet.total_earnings?.toFixed(2)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Today's Earnings
              </div>
              <div className="text-xl font-semibold text-purple-600">
                ₹{wallet.total_earnings_today?.toFixed(2)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Free Rides Used
              </div>
              <div className="text-xl font-semibold text-orange-600">
                {wallet.free_rides_used || 0}
              </div>
            </div>
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg border border-red-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Total Admin Commission
              </div>
              <div className="text-xl font-semibold text-red-600">
                ₹{totalAdminCommission.toFixed(2)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg border border-indigo-200">
              <div className="text-xs font-medium text-gray-600 mb-1">
                Total Transactions
              </div>
              <div className="text-xl font-semibold text-indigo-600">
                {allTransactions.length}
              </div>
            </div>
          </div>
        </div>

        {/* Day-wise Stats */}
        {dayWiseDataArray.length > 0 && (
          <div className="p-6 bg-white rounded-lg shadow-sm mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Day-wise Commission & Earnings
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {dayWiseDataArray.slice(0, 8).map((item, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-lg border border-gray-200"
                >
                  <div className="text-sm font-semibold text-gray-700 mb-2">
                    {item.date}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Admin:</span>
                      <span className="text-sm font-semibold text-red-600">
                        ₹{item.adminCommission.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Rider:</span>
                      <span className="text-sm font-semibold text-green-600">
                        ₹{item.riderEarnings.toFixed(2)}
                      </span>
                    </div>
                    <div className="border-t border-gray-200 pt-1.5 mt-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium text-gray-700">
                          Total:
                        </span>
                        <span className="text-sm font-bold text-blue-600">
                          ₹{item.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {dayWiseDataArray.length > 8 && (
              <p className="mt-4 text-sm text-gray-600">
                Showing last 8 days. Total days with transactions:{" "}
                {dayWiseDataArray.length}
              </p>
            )}
          </div>
        )}

        {/* Filters */}
        <div className="p-6 bg-white rounded-lg shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search by reason, payment ID, or type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Filter size={18} className="text-gray-500" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm min-w-[200px]"
              >
                <option value="all">All Transactions</option>
                <option value="credit">Credits</option>
                <option value="debit">Debits</option>
                <option value="earning">Earnings</option>
                <option value="recharge">Recharges</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <DataTable
            columns={columns}
            data={filteredTransactions}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[5, 10, 20, 50, 100]}
            paginationComponentOptions={{
              rowsPerPageText: "Rows per page:",
              rangeSeparatorText: "of",
              selectAllRowsItem: false,
            }}
            responsive
            highlightOnHover
            pointerOnHover
            noDataComponent={
              <div className="py-16 text-center">
                <svg
                  className="mx-auto h-16 w-16 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 className="mt-4 text-base font-medium text-gray-900">
                  No transactions found
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  {searchTerm
                    ? `No transactions match "${searchTerm}"`
                    : "No transactions available for this wallet"}
                </p>
              </div>
            }
            customStyles={{
              table: {
                style: {
                  width: "100%",
                  minWidth: "100%",
                },
              },
              tableWrapper: {
                style: {
                  display: "block",
                  width: "100%",
                  overflowX: "auto",
                },
              },
              responsiveWrapper: {
                style: {
                  overflowX: "auto",
                },
              },
              rows: {
                style: {
                  borderBottom: "1px solid #e5e7eb",
                  fontSize: "13px",
                  minHeight: "56px",
                  "&:hover": {
                    backgroundColor: "#f9fafb",
                    cursor: "pointer",
                  },
                },
              },
              headRow: {
                style: {
                  fontWeight: 600,
                  fontSize: "13px",
                  color: "#ffffff",
                  backgroundColor: "#16a34a",
                  borderBottom: "2px solid #15803d",
                  minHeight: "52px",
                },
              },
              headCells: {
                style: {
                  fontSize: "13px",
                  fontWeight: "600",
                  paddingLeft: "16px",
                  paddingRight: "16px",
                },
              },
              cells: {
                style: {
                  fontSize: "13px",
                  paddingLeft: "16px",
                  paddingRight: "16px",
                  paddingTop: "12px",
                  paddingBottom: "12px",
                },
              },
              pagination: {
                style: {
                  borderTop: "1px solid #e5e7eb",
                  padding: "20px 24px",
                  backgroundColor: "#ffffff",
                  minHeight: "64px",
                },
                pageButtonsStyle: {
                  borderRadius: "6px",
                  height: "36px",
                  minWidth: "36px",
                  padding: "4px 8px",
                  margin: "0 4px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  border: "1px solid #d1d5db",
                  backgroundColor: "#ffffff",
                  color: "#374151",
                  "&:hover:not(:disabled)": {
                    backgroundColor: "#f3f4f6",
                  },
                  "&:disabled": {
                    cursor: "not-allowed",
                    opacity: 0.5,
                  },
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default WalletDetails;
