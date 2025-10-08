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
          className={`px-2 py-1 rounded text-sm font-medium ${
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
    <div className="page">
      <div className="page-header mb-7 flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-2xl font-semibold">Restaurant Payment Dues</h1>
        {hasPermission(
          userPermissions,
          "Restaurant Payable",
          "restaurant_payable_update"
        ) && (
          <div className="flex items-center gap-3">
            <button
              onClick={openFilePicker}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 shadow-sm"
              disabled={loading}
            >
              Import Excel
            </button>
            <button
              onClick={handleExportExcel}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 shadow-sm"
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
        <div className="mb-4 text-red-600 bg-red-50 border border-red-200 p-3 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white shadow-md rounded-lg p-6">Loading...</div>
      ) : (
        <Table headers={headers} data={rows} rowKey={"_id"} className="" />
      )}

      {/* Modal for preview */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg w-[95%] md:w-[80%] lg:w-[70%] max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Payment Review Sheet</h2>
              <button
                onClick={closeModal}
                className="text-gray-600 hover:text-black text-xl"
              >
                ✕
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="table-auto w-full text-left border">
                <thead>
                  <tr className=" bg-green-600 text-white rounded hover:bg-green-700">
                    {importPreview.headers.map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2 border-b text-sm font-medium"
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
                        className={`odd:bg-white even:bg-gray-50 ${
                          invalid ? "bg-red-100" : ""
                        }`}
                      >
                        {importPreview.headers.map((h) => (
                          <td
                            key={h}
                            className="px-3 py-2 border-b text-sm whitespace-nowrap"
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

            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleUploadToServer}
                className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
                disabled={loading}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantPendingList;
