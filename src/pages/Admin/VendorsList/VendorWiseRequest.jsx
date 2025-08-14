import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import apiRequest from "@/lib/utils/apiInstance";

function VendorWiseRequest() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const vendorId = queryParams.get("vendorId");

  const categories = [
    { key: "fssai_detail", label: "FSSAI Detail" },
    { key: "gstn_detail", label: "GSTN Detail" },
    { key: "pan_detail", label: "PAN Detail" },
    { key: "bank_detail", label: "Bank Detail" },
    { key: "restaurant_profile", label: "Restaurant Profile" },
  ];

  const statuses = ["pending", "approved", "declined"];

  const [activeCategory, setActiveCategory] = useState(categories[0].key);
  const [activeStatus, setActiveStatus] = useState("pending");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const rowsPerPage = 10;

  const fetchData = useCallback(async () => {
    try {
      if (!vendorId) return;
      setLoading(true);
      const response = await apiRequest(
        "GET",
        `/admin/requests/vendor-wise-requests?vendorId=${vendorId}`
      );
      console.log("Vendor Requests Response:", response);
      const apiData = response?.data?.data || [];
      setRequests(apiData);
    } catch (error) {
      console.error("Error fetching vendor requests:", error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchData();
  }, [vendorId, fetchData]);

  const filteredData = useMemo(() => {
    return requests.filter(
      (item) =>
        item.type === activeCategory &&
        item.status?.toLowerCase() === activeStatus &&
        JSON.stringify(item).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [requests, activeCategory, activeStatus, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "text-green-500";
      case "pending":
        return "text-yellow-500";
      case "declined":
        return "text-red-500";
      default:
        return "";
    }
  };

  const renderRow = (row) => {
    const vendor = row.vendor?.[0] || {};
    const restaurantDetail = row.restaurant?.[0] || {};

    switch (activeCategory) {
      case "pan_detail":
        return (
          <>
            <td className="border p-2">{row._id}</td>
            <td className="border p-2">
              {vendor.pan_detail?.pan_number || "-"}
            </td>
            <td className="border p-2">
              {vendor.pan_detail?.image && (
                <img
                  src={`${import.meta.env.VITE_BACKEND_BASE_URL}/${
                    vendor.pan_detail.image
                  }`}
                  alt="PAN"
                  className="w-16 h-16 object-cover"
                />
              )}
            </td>
            <td
              className={`border p-2 capitalize ${getStatusColor(row.status)}`}
            >
              {row.status}
            </td>
          </>
        );

      case "gstn_detail":
        return (
          <>
            <td className="border p-2">{row._id}</td>
            <td className="border p-2">
              {vendor.gstn_detail?.gstn_number || "-"}
            </td>
            <td className="border p-2">
              {vendor.gstn_detail?.expiration_date || "-"}
            </td>
            <td className="border p-2">
              {vendor.gstn_detail?.image && (
                <img
                  src={`${import.meta.env.VITE_BACKEND_BASE_URL}/${
                    vendor.gstn_detail.image
                  }`}
                  alt="GSTN"
                  className="w-16 h-16 object-cover"
                />
              )}
            </td>
            <td
              className={`border p-2 capitalize ${getStatusColor(row.status)}`}
            >
              {row.status}
            </td>
          </>
        );

      case "bank_detail":
        return (
          <>
            <td className="border p-2">{row._id}</td>
            <td className="border p-2">
              {vendor.bank_detail?.bank_name || "-"}
            </td>
            <td className="border p-2">
              {vendor.bank_detail?.account_number || "-"}
            </td>
            <td className="border p-2">
              {vendor.bank_detail?.ifsc_code || "-"}
            </td>
            <td
              className={`border p-2 capitalize ${getStatusColor(row.status)}`}
            >
              {row.status}
            </td>
          </>
        );

      case "fssai_detail":
        return (
          <>
            <td className="border p-2">{row._id}</td>
            <td className="border p-2">
              {vendor.fssai_detail?.account_number || "-"}
            </td>
            <td className="border p-2">
              {vendor.fssai_detail?.expiration_date || "-"}
            </td>
            <td className="border p-2">
              {vendor.fssai_detail?.image && (
                <img
                  src={`${import.meta.env.VITE_BACKEND_BASE_URL}/${
                    vendor.fssai_detail.image
                  }`}
                  alt="FSSAI"
                  className="w-16 h-16 object-cover"
                />
              )}
            </td>
            <td
              className={`border p-2 capitalize ${getStatusColor(row.status)}`}
            >
              {row.status}
            </td>
          </>
        );

      case "restaurant_profile":
        return (
          <>
            <td className="border p-2">{row._id}</td>
            <td className="border p-2">{row.request.name || "-"}</td>
            <td className="border p-2">{row.request.address || "-"}</td>
            <td className="border p-2">{row.request.phone || "-"}</td>
            <td
              className={`border p-2 capitalize ${getStatusColor(row.status)}`}
            >
              {row.status}
            </td>
          </>
        );

      default:
        return (
          <td className={`border p-2 capitalize ${getStatusColor(row.status)}`}>
            {row.status}
          </td>
        );
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Vendor Requests</h1>

      <div className="flex gap-2 mb-4">
        {categories.map((category) => (
          <button
            key={category.key}
            onClick={() => setActiveCategory(category.key)}
            className={`px-4 py-2 rounded ${
              activeCategory === category.key
                ? "bg-blue-500 text-white"
                : "bg-gray-200"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2 mb-4">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setActiveStatus(status)}
            className={`px-4 py-2 rounded capitalize ${
              activeStatus === status
                ? "bg-green-500 text-white"
                : "bg-gray-200"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="flex items-center border rounded mb-4 px-2">
        <FaSearch className="text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          className="flex-1 p-2 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead>
            <tr>
              {activeCategory === "pan_detail" && (
                <>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">PAN Number</th>
                  <th className="border p-2">Image</th>
                  <th className="border p-2">Status</th>
                </>
              )}
              {activeCategory === "gstn_detail" && (
                <>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">GSTN Number</th>
                  <th className="border p-2">Expiration Date</th>
                  <th className="border p-2">Image</th>
                  <th className="border p-2">Status</th>
                </>
              )}
              {activeCategory === "bank_detail" && (
                <>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Bank Name</th>
                  <th className="border p-2">Account Number</th>
                  <th className="border p-2">IFSC</th>
                  <th className="border p-2">Status</th>
                </>
              )}
              {activeCategory === "fssai_detail" && (
                <>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Account Number</th>
                  <th className="border p-2">Expiration Date</th>
                  <th className="border p-2">Image</th>
                  <th className="border p-2">Status</th>
                </>
              )}
              {activeCategory === "restaurant_profile" && (
                <>
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Address</th>
                  <th className="border p-2">Phone</th>
                  <th className="border p-2">Status</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center p-4">
                  Loading...
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center p-4">
                  No data found
                </td>
              </tr>
            ) : (
              paginatedData.map((row) => (
                <tr key={row._id} className="hover:bg-gray-100">
                  {renderRow(row)}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default VendorWiseRequest;
