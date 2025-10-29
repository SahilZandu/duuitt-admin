import React, { useState } from "react";
import { X, Download, Filter, Search } from "lucide-react";
import DataTable from "react-data-table-component";

const WalletDetailsModal = ({ isOpen, onClose, walletData }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [expandedRows, setExpandedRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  if (!isOpen || !walletData) return null;

  const { transaction_history = [], earning_transaction_history = [] } = walletData;

  // Combine both transaction histories
  const allTransactions = [
    ...transaction_history.map(tx => ({ ...tx, source: 'wallet' })),
    ...earning_transaction_history.map(tx => ({ ...tx, source: 'earning' }))
  ].sort((a, b) => new Date(b.timestamp || b.created_at) - new Date(a.timestamp || a.created_at));

  // Calculate total admin commission
  const totalAdminCommission = allTransactions.reduce((total, tx) => {
    return total + (tx.admin_commission_amount || 0);
  }, 0);

  // Calculate day-wise admin commission and rider earnings
  const dayWiseData = allTransactions.reduce((acc, tx) => {
    const date = new Date(tx.timestamp || tx.created_at).toDateString();
    if (!acc[date]) {
      acc[date] = { adminCommission: 0, riderEarnings: 0 };
    }
    
    // Add admin commission
    acc[date].adminCommission += tx.admin_commission_amount || 0;
    
    // Add rider earnings (for credit-earning transactions)
    if (tx.type === 'credit-earning' && tx.amount > 0) {
      acc[date].riderEarnings += tx.amount || 0;
    }
    
    return acc;
  }, {});

  // Convert to array and sort by date
  const dayWiseDataArray = Object.entries(dayWiseData)
    .map(([date, data]) => ({ 
      date, 
      adminCommission: data.adminCommission,
      riderEarnings: data.riderEarnings,
      total: data.adminCommission + data.riderEarnings
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  // Filter transactions based on search and type
  const filteredTransactions = allTransactions.filter(transaction => {
    const matchesSearch = 
      transaction.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.payment_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.type?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterType === "all" || 
      transaction.type?.toLowerCase().includes(filterType.toLowerCase());

    return matchesSearch && matchesFilter;
  });

  const columns = [
    {
      name: "Date & Time",
      selector: (row) => new Date(row.timestamp || row.created_at).toLocaleString(),
      sortable: true,
      width: "140px",
      minWidth: "120px",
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
          <span className={`px-1 sm:px-2 py-1 rounded-full text-xs font-medium ${
            typeColors[row.type] || "bg-gray-100 text-gray-800"
          }`}>
            <span className="hidden sm:inline">{row.type?.replace('-', ' ').toUpperCase()}</span>
            <span className="sm:hidden">{row.type?.charAt(0).toUpperCase()}</span>
          </span>
        );
      },
      width: "80px",
      minWidth: "60px",
    },
    {
      name: "Amount",
      cell: (row) => (
        <span className={`font-semibold text-sm ${
          row.type === 'credit' || row.type === 'credit-earning' 
            ? 'text-green-600' 
            : 'text-red-600'
        }`}>
          {row.type === 'credit' || row.type === 'credit-earning' ? '+' : '-'}₹{row.amount?.toFixed(2)}
        </span>
      ),
      sortable: true,
      width: "100px",
      minWidth: "80px",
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
          <span className={`px-1 sm:px-2 py-1 rounded-full text-xs font-medium ${
            statusColors[row.status] || "bg-gray-100 text-gray-800"
          }`}>
            <span className="hidden sm:inline">{row.status?.toUpperCase()}</span>
            <span className="sm:hidden">{row.status?.charAt(0).toUpperCase()}</span>
          </span>
        );
      },
      width: "80px",
      minWidth: "60px",
    },
    {
      name: "Reason",
      cell: (row) => (
        <div className="max-w-xs">
          <p className="text-xs sm:text-sm text-gray-700 truncate" title={row.reason}>
            {row.reason}
          </p>
        </div>
      ),
      width: "150px",
      minWidth: "120px",
    },
    {
      name: "Payment ID",
      cell: (row) => (
        <div className="max-w-xs">
          <p className="text-xs text-gray-500 font-mono truncate" title={row.payment_id}>
            {row.payment_id}
          </p>
        </div>
      ),
      width: "120px",
      minWidth: "100px",
    },
    {
      name: "Admin Commission",
      cell: (row) => (
        row.admin_commission_amount ? (
          <span className="text-orange-600 font-medium text-sm">
            ₹{row.admin_commission_amount.toFixed(2)}
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        )
      ),
      width: "100px",
      minWidth: "80px",
    },
  ];

  const exportToCSV = () => {
    const csvContent = [
      ["Date", "Type", "Amount", "Status", "Reason", "Payment ID", "Admin Commission"],
      ...filteredTransactions.map(tx => [
        new Date(tx.timestamp || tx.created_at).toLocaleString(),
        tx.type,
        tx.amount,
        tx.status,
        tx.reason,
        tx.payment_id,
        tx.admin_commission_amount || ""
      ])
    ].map(row => row.join(",")).join("\n");

    // Add summary data at the top
    const summaryData = [
      ["Wallet Summary"],
      ["Current Balance", walletData.balance?.toFixed(2)],
      ["Total Earnings", walletData.total_earnings?.toFixed(2)],
      ["Today's Earnings", walletData.total_earnings_today?.toFixed(2)],
      ["Free Rides Used", walletData.free_rides_used || 0],
      ["Total Admin Commission", totalAdminCommission.toFixed(2)],
      ["Total Transactions", allTransactions.length],
      [""], // Empty row
      ["Day-wise Commission & Earnings"],
      ["Date", "Admin Commission", "Rider Earnings", "Total"],
      ...dayWiseDataArray.map(item => [
        item.date, 
        item.adminCommission.toFixed(2), 
        item.riderEarnings.toFixed(2), 
        item.total.toFixed(2)
      ]),
      [""], // Empty row
      ["Transaction History"]
    ].map(row => row.join(",")).join("\n");

    const fullCsvContent = summaryData + "\n" + csvContent;

    const blob = new Blob([fullCsvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wallet_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[95vh] sm:max-h-[90vh] flex flex-col mx-2 sm:mx-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 border-b border-gray-200 gap-4">
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Wallet Details</h2>
            <p className="text-sm text-gray-600 mt-1">
              Current Balance: <span className="font-semibold text-green-600">₹{walletData.balance?.toFixed(2)}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm sm:text-base"
            >
              <Download size={14} className="sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} className="sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Wallet Summary */}
        <div className="p-4 sm:p-6 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Current Balance</div>
              <div className="text-lg sm:text-2xl font-bold text-green-600">₹{walletData.balance?.toFixed(2)}</div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Total Earnings</div>
              <div className="text-base sm:text-xl font-semibold text-blue-600">₹{walletData.total_earnings?.toFixed(2)}</div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Today's Earnings</div>
              <div className="text-base sm:text-xl font-semibold text-purple-600">₹{walletData.total_earnings_today?.toFixed(2)}</div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Free Rides Used</div>
              <div className="text-base sm:text-xl font-semibold text-orange-600">{walletData.free_rides_used || 0}</div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Total Admin Commission</div>
              <div className="text-base sm:text-xl font-semibold text-red-600">₹{totalAdminCommission.toFixed(2)}</div>
            </div>
            <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
              <div className="text-xs sm:text-sm text-gray-600">Total Transactions</div>
              <div className="text-base sm:text-xl font-semibold text-indigo-600">{allTransactions.length}</div>
            </div>
          </div>
        </div>

        {/* Day-wise Admin Commission & Rider Earnings */}
        {dayWiseDataArray.length > 0 && (
          <div className="p-4 sm:p-6 bg-blue-50 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Day-wise Commission & Earnings</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {dayWiseDataArray.slice(0, 8).map((item, index) => (
                <div key={index} className="bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
                  <div className="text-xs sm:text-sm text-gray-600 mb-2">{item.date}</div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Admin Commission:</span>
                      <span className="text-xs sm:text-sm font-semibold text-red-600">₹{item.adminCommission.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">Rider Earnings:</span>
                      <span className="text-xs sm:text-sm font-semibold text-green-600">₹{item.riderEarnings.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-1 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium text-gray-700">Total:</span>
                        <span className="text-xs sm:text-sm font-bold text-blue-600">₹{item.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {dayWiseDataArray.length > 8 && (
              <div className="mt-3 text-xs sm:text-sm text-gray-600">
                Showing last 8 days. Total days with transactions: {dayWiseDataArray.length}
              </div>
            )}
          </div>
        )}

        {/* Filters and Search */}
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-gray-500" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-2 sm:px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              >
                <option value="all">All Transactions</option>
                <option value="credit">Credits</option>
                <option value="debit">Debits</option>
                <option value="earning">Earnings</option>
                <option value="recharge">Recharges</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transaction Table */}
        <div className="flex-1 overflow-auto">
          {/* Debug info - remove this after testing */}
          <div className="p-2 bg-yellow-50 text-xs text-gray-600 border-b">
            Total transactions: {filteredTransactions.length} | Rows per page: {rowsPerPage} | Current page: {currentPage}
          </div>
          <DataTable
            columns={columns}
            data={filteredTransactions}
            pagination
            paginationServer={false}
            paginationPerPage={rowsPerPage}
            paginationRowsPerPageOptions={[5, 10, 20, 50, 100]}
            paginationTotalRows={filteredTransactions.length}
            paginationDefaultPage={currentPage}
            onChangePage={(page) => setCurrentPage(page)}
            onChangeRowsPerPage={(newPerPage, newPage) => {
              setRowsPerPage(newPerPage);
              setCurrentPage(newPage);
            }}
            paginationComponentOptions={{
              rowsPerPageText: 'Rows per page:',
              rangeSeparatorText: 'of',
              selectAllRowsItem: true,
              selectAllRowsItemText: 'All',
            }}
            paginationIconFirstPage
            paginationIconLastPage
            paginationIconNext
            paginationIconPrevious
            noDataComponent={
              <div className="py-12 text-center">
                <div className="text-gray-600">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions found</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {searchTerm ? `No transactions match "${searchTerm}"` : "No transactions available"}
                  </p>
                </div>
              </div>
            }
            customStyles={{
              table: {
                style: {
                  fontSize: "12px",
                },
              },
              rows: {
                style: {
                  borderBottom: "1px solid #e5e7eb",
                  fontSize: "12px",
                  minHeight: "48px",
                },
              },
              headRow: {
                style: {
                  fontWeight: 500,
                  fontSize: "12px",
                  color: "#fff",
                  backgroundColor: "#16a34a",
                },
              },
              headCells: {
                style: {
                  fontSize: "12px",
                  fontWeight: "600",
                  padding: "8px 4px",
                },
              },
              cells: {
                style: {
                  fontSize: "12px",
                  padding: "8px 4px",
                },
              },
              pagination: {
                style: {
                  borderTop: "1px solid #e5e7eb",
                  padding: "12px 16px",
                  backgroundColor: "#f9fafb",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  minHeight: "60px",
                  flexWrap: "wrap",
                  gap: "8px",
                },
              },
              paginationButton: {
                style: {
                  backgroundColor: "white",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  padding: "6px 10px",
                  margin: "0 2px",
                  cursor: "pointer",
                  color: "#374151",
                  fontWeight: "500",
                  minWidth: "32px",
                  textAlign: "center",
                  transition: "all 0.2s ease",
                  fontSize: "12px",
                },
              },
              paginationButtonCurrent: {
                style: {
                  backgroundColor: "#16a34a",
                  border: "1px solid #16a34a",
                  color: "white",
                  fontWeight: "600",
                },
              },
              paginationButtonHover: {
                style: {
                  backgroundColor: "#f3f4f6",
                  borderColor: "#9ca3af",
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default WalletDetailsModal;
