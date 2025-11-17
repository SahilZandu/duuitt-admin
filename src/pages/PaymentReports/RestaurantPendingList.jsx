import React, { useEffect, useMemo, useRef, useState } from "react";
import apiRequest from "@/lib/utils/apiInstance";
import Table from "@/components/Table/Table";
import formatDate from "@/helpers/formatDate";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";
import { fetchUserPermissions, hasPermission } from "../../utils/permission";

const RestaurantPendingList = () => {
  const [rows, setRows] = useState([]);
  const [rawList, setRawList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [importPreview, setImportPreview] = useState({ headers: [], rows: [] });
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const [userPermissions, setUserPermissions] = useState({});

  const headers = useMemo(
    () => [
      "Sr.No",
      "Restaurant",
      "Vendor",
      "Payout Cycle",
      "Total Week Order",
      "Payout Date",
      "Payout Amt",
      "Status",
    ],
    []
  );

  const mapToRow = (item) => {
    const statusText = item?.status
      ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
      : "-";
    return {
      _id: item?._id,
      restaurant: item?.restaurant_id?.name || "-",
      vendor: item?.vendor_id?.name || "-",
      payout_cycle: item?.payout_cycle || "-",
      total_week_order: item?.total_week_order ?? 0,
      payout_date: item?.payout_date ? formatDate(item.payout_date) : "-",
      payout_amt:
        typeof item?.payout_amt === "number" ? item.payout_amt.toFixed(2) : "-",
      status: (
        <span
          className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-[10px] sm:text-xs md:text-sm font-medium ${
            statusText.toLowerCase() === "failed"
              ? "bg-red-100 text-red-700"
              : statusText.toLowerCase() === "pending"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {statusText}
        </span>
      ),
    };
  };

  // ✅ fetch API data
  const fetchPending = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(
        "GET",
        "/food-order/get-restaurant-pending-payment-list"
      );
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      setRawList(list);
      setRows(list.map(mapToRow));
    } catch (e) {
      setError("Failed to load pending payments");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = async () => {
    if (!rawList.length) return;

    const exportRows = rawList.map((item, index) => {
      return {
        "Sr No": index + 1,
        "Restaurant Name": item?.restaurant_id?.name || "",
        "Vendor Name": item?.vendor_id?.name || "",
        "Vendor Phone": item?.vendor_id?.phone
          ? String(item.vendor_id.phone)
          : "",
        "Vendor Email": item?.vendor_id?.email || "",
        "Bank Name": item?.vendor_id?.bank_detail?.bank_name || "",
        "Account Number": item?.vendor_id?.bank_detail?.account_number
          ? String(item.vendor_id.bank_detail.account_number)
          : "",
        "IFSC Code": item?.vendor_id?.bank_detail?.ifsc_code || "",
        "Bank Status": item?.vendor_id?.bank_detail?.status || "",
        "Payout Cycle": item?.payout_cycle || "",
        "Total Week Order": item?.total_week_order ?? 0,
        "Payout Date": item?.payout_date ? formatDate(item.payout_date) : "",
        "Payout Amount":
          typeof item?.payout_amt === "number" ? item.payout_amt : "",
        Status: item?.status || "",

        // 🆕 Extra fields
        UTR: item?.utr || "",
        "Transaction Id": item?.transaction_id || "",

        "Created At": item?.createdAt ? formatDate(item.createdAt) : "",
        "Updated At": item?.updatedAt ? formatDate(item.updatedAt) : "",
        "Record Id": item?._id || "",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 22 },
      { wch: 16 },
      { wch: 26 },
      { wch: 18 },
      { wch: 22 },
      { wch: 14 },
      { wch: 14 },
      { wch: 24 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 12 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 }, // UTR
      { wch: 20 }, // Transaction Id
      { wch: 30 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "PendingPayments");
    XLSX.writeFile(
      workbook,
      `restaurant-pending-payments-${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`
    );
  };

  useEffect(() => {
    fetchPending();
    loadUserPermissions();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      // Set empty permissions object as fallback
      setUserPermissions({});
    }
  };

  const openFilePicker = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    fileInputRef.current?.click();
  };

  const handleReadExcel = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
      const headers = json.length ? Object.keys(json[0]) : [];
      setImportPreview({ headers, rows: json });
    } catch (e) {
      console.error(e);
      toast.error("Failed to read Excel file");
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    await handleReadExcel(file);
    toast.success("File loaded. Review preview below.");
    setIsModalOpen(true); // open modal automatically
  };

  // ✅ Upload parsed data, then refresh main table
  const handleUploadToServer = async () => {
    if (!importPreview.rows.length) {
      toast.info("Load an Excel file first to parse data.");
      return;
    }

    // 🔎 Validation: UTR + Transaction Id required if status is Success/Paid
    const invalidRows = importPreview.rows.filter((row) => {
      const status = (row.Status || "").toLowerCase();
      const isPaid = status === "success" || status === "paid";
      return (
        isPaid &&
        (!row.UTR ||
          row.UTR.trim() === "" ||
          !row["Transaction Id"] ||
          row["Transaction Id"].trim() === "")
      );
    });

    if (invalidRows.length > 0) {
      toast.error(
        `Upload failed: ${invalidRows.length} record(s) have missing UTR or Transaction Id for "Success/Paid" status.`
      );
      return;
    }

    try {
      setLoading(true);
      const payload = { rows: importPreview.rows };
      await apiRequest(
        "POST",
        "/food-order/upload-restaurant-pending-payment-list",
        payload
      );
      toast.success("Restaurant payment details updated successfully");

      closeModal();
      fetchPending(); // ✅ Refresh after upload
    } catch (e) {
      console.error(e);
      toast.error("Upload failed: Some records do not exist in system.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="page-header mb-4 sm:mb-6 md:mb-7 flex flex-col sm:flex-row flex-wrap justify-between items-start sm:items-center gap-3 sm:gap-4">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-gray-900">Restaurant Payment Dues</h1>
        {hasPermission(
          userPermissions,
          "Restaurant Payable",
          "restaurant_payable_update"
        ) && (
          <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={openFilePicker}
              className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 shadow-sm transition text-xs sm:text-sm touch-manipulation"
              disabled={loading}
            >
              Import Excel
            </button>
            <button
              onClick={handleExportExcel}
              className="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 active:bg-green-800 shadow-sm transition text-xs sm:text-sm touch-manipulation"
              disabled={loading || !rawList.length}
            >
              Export Excel
            </button>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />

      {error && (
        <div className="mb-4 text-red-600 bg-red-50 border border-red-200 p-3 sm:p-4 rounded-lg text-xs sm:text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white shadow-md rounded-lg p-4 sm:p-6 text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-3 sm:mt-4 text-gray-600 text-xs sm:text-sm">Loading payments...</p>
        </div>
      ) : (
        <Table headers={headers} data={rows} rowKey={"_id"} className="" />
      )}

      {/* Modal for preview */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-[95%] sm:max-w-[90%] md:max-w-[85%] lg:max-w-[75%] xl:max-w-[70%] max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-3 sm:p-4 md:p-6 border-b border-gray-200">
              <h2 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900">Payment Review Sheet</h2>
              <button
                onClick={closeModal}
                className="text-gray-600 hover:text-gray-900 text-xl sm:text-2xl w-8 h-8 flex items-center justify-center touch-manipulation"
              >
                ✕
              </button>
            </div>

            <div className="p-3 sm:p-4 md:p-6">
              <div className="overflow-x-auto -mx-3 sm:-mx-4 md:-mx-6 px-3 sm:px-4 md:px-6">
                <table className="table-auto w-full text-left border border-gray-200">
                  <thead>
                    <tr className="bg-green-600 text-white">
                      {importPreview.headers.map((h) => (
                        <th
                          key={h}
                          className="px-2 sm:px-3 py-2 sm:py-2.5 border-b border-green-700 text-[10px] sm:text-xs md:text-sm font-medium whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {importPreview.rows.map((r, idx) => {
                      const status = (r.Status || "").toLowerCase();
                      const isPaid = status === "success" || status === "paid";
                      const invalid =
                        isPaid &&
                        (!r.UTR ||
                          r.UTR.trim() === "" ||
                          !r["Transaction Id"] ||
                          r["Transaction Id"].trim() === "");
                      return (
                        <tr
                          key={idx}
                          className={`transition ${
                            invalid
                              ? "bg-red-50 hover:bg-red-100"
                              : "odd:bg-white even:bg-gray-50 hover:bg-gray-100"
                          }`}
                        >
                          {importPreview.headers.map((h) => (
                            <td
                              key={h}
                              className="px-2 sm:px-3 py-2 border-b border-gray-200 text-[10px] sm:text-xs md:text-sm whitespace-nowrap"
                            >
                              {String(r[h])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {importPreview.rows.some((r) => {
                const status = (r.Status || "").toLowerCase();
                const isPaid = status === "success" || status === "paid";
                return isPaid && (!r.UTR || r.UTR.trim() === "" || !r["Transaction Id"] || r["Transaction Id"].trim() === "");
              }) && (
                <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-[10px] sm:text-xs md:text-sm font-medium">
                    ⚠ Warning: Some rows with &ldquo;Success/Paid&rdquo; status are missing UTR or Transaction ID (highlighted in red)
                  </p>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-3 sm:p-4 md:p-6 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
              <button
                onClick={closeModal}
                className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 active:bg-gray-400 transition text-xs sm:text-sm font-medium touch-manipulation"
              >
                Cancel
              </button>
              <button
                onClick={handleUploadToServer}
                className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 active:bg-green-800 transition text-xs sm:text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                disabled={loading}
              >
                {loading ? "Uploading..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantPendingList;
