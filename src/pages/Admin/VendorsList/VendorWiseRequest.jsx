import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaSearch, FaArrowLeft } from "react-icons/fa";
import apiRequest from "@/lib/utils/apiInstance";
import { toast } from "react-toastify";

function VendorWiseRequest() {
  const location = useLocation();
  const navigate = useNavigate();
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
  const [updatingRequestId, setUpdatingRequestId] = useState(null);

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
        return "text-green-600 bg-green-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium capitalize inline-block";
      case "pending":
        return "text-yellow-600 bg-yellow-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium capitalize inline-block";
      case "declined":
        return "text-red-600 bg-red-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium capitalize inline-block";
      default:
        return "";
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      setUpdatingRequestId(requestId);
      const payload = {
        vendor_id: vendorId,
        request_id: requestId,
        status: newStatus,
        type: activeCategory,
      };

      const response = await apiRequest(
        "POST",
        "/admin/requests/update",
        payload
      );
      toast.success(response?.data?.message || "Status updated successfully");

      // Refresh data after successful update
      await fetchData();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error(error?.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingRequestId(null);
    }
  };

  const renderRow = (row) => {
    const vendor = row.vendor?.[0] || {};

    switch (activeCategory) {
      case "pan_detail":
        return (
          <>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600 break-all">{row._id}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm font-medium text-gray-900">
              {vendor.pan_detail?.pan_number || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {vendor.pan_detail?.image ? (
                <img
                  src={`${vendor.pan_detail.image}`}
                  alt="PAN"
                  className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-cover rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => window.open(vendor.pan_detail.image, '_blank')}
                />
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">-</span>
              )}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <span className={getStatusColor(row.status)}>
                {row.status}
              </span>
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {row.status === "pending" ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleStatusUpdate(row._id, "approved")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(row._id, "declined")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Decline"}
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">No actions available</span>
              )}
            </td>
          </>
        );

      case "gstn_detail":
        return (
          <>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600 break-all">{row._id}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm font-medium text-gray-900">
              {vendor.gstn_detail?.gstn_number || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">
              {vendor.gstn_detail?.expiration_date || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {vendor.gstn_detail?.image ? (
                <img
                  src={`${vendor.gstn_detail.image}`}
                  alt="GSTN"
                  className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-cover rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => window.open(vendor.gstn_detail.image, '_blank')}
                />
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">-</span>
              )}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <span className={getStatusColor(row.status)}>
                {row.status}
              </span>
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {row.status === "pending" ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleStatusUpdate(row._id, "approved")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(row._id, "declined")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Decline"}
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">No actions available</span>
              )}
            </td>
          </>
        );

      case "bank_detail":
        return (
          <>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600 break-all">{row._id}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm font-medium text-gray-900">
              {vendor.bank_detail?.bank_name || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">
              {vendor.bank_detail?.account_number || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">
              {vendor.bank_detail?.ifsc_code || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <span className={getStatusColor(row.status)}>
                {row.status}
              </span>
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {row.status === "pending" ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleStatusUpdate(row._id, "approved")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(row._id, "declined")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Decline"}
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">No actions available</span>
              )}
            </td>
          </>
        );

      case "fssai_detail":
        return (
          <>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600 break-all">{row._id}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm font-medium text-gray-900">
              {vendor.fssai_detail?.account_number || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">
              {vendor.fssai_detail?.expiration_date || "-"}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {vendor.fssai_detail?.image ? (
                <img
                  src={`${vendor.fssai_detail.image}`}
                  alt="FSSAI"
                  className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 object-cover rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => window.open(vendor.fssai_detail.image, '_blank')}
                />
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">-</span>
              )}
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <span className={getStatusColor(row.status)}>
                {row.status}
              </span>
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {row.status === "pending" ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleStatusUpdate(row._id, "approved")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(row._id, "declined")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Decline"}
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">No actions available</span>
              )}
            </td>
          </>
        );

      case "restaurant_profile":
        return (
          <>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600 break-all">{row._id}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm font-medium text-gray-900">{row.request?.name || "-"}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">{row.request?.address || "-"}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-[10px] sm:text-xs md:text-sm text-gray-600">{row.request?.phone || "-"}</td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              <span className={getStatusColor(row.status)}>
                {row.status}
              </span>
            </td>
            <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
              {row.status === "pending" ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => handleStatusUpdate(row._id, "approved")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Approve"}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(row._id, "declined")}
                    disabled={updatingRequestId === row._id}
                    className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] sm:text-xs md:text-sm font-medium rounded-lg hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
                  >
                    {updatingRequestId === row._id ? "Updating..." : "Decline"}
                  </button>
                </div>
              ) : (
                <span className="text-gray-400 text-[10px] sm:text-xs">No actions available</span>
              )}
            </td>
          </>
        );

      default:
        return (
          <td className="px-6 py-4">
            <span className={getStatusColor(row.status)}>
              {row.status}
            </span>
          </td>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-4 sm:mb-6 md:mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-3 sm:mb-4 group transition-all duration-200 touch-manipulation"
          >
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform duration-200 text-sm sm:text-base" />
            <span className="font-medium text-sm sm:text-base">Back</span>
          </button>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-1 sm:mb-2">Vendor Requests Management</h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-600">Review and manage vendor documentation requests</p>
        </div>

        {/* Category Tabs */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-md p-3 sm:p-4 mb-4 sm:mb-6">
          <h2 className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2 sm:mb-3">Document Categories</h2>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {categories.map((category) => (
              <button
                key={category.key}
                onClick={() => setActiveCategory(category.key)}
                className={`px-3 py-2 sm:px-4 md:px-5 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 transform hover:scale-105 touch-manipulation ${
                  activeCategory === category.key
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter & Search */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-md p-3 sm:p-4 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-col md:flex-row md:items-start md:justify-between gap-4">
            {/* Status Filters */}
            <div className="flex-1">
              <h2 className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2 sm:mb-3">Status Filter</h2>
              <div className="flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => setActiveStatus(status)}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg capitalize text-xs sm:text-sm font-medium transition-all duration-200 transform hover:scale-105 touch-manipulation ${
                      activeStatus === status
                        ? status === "approved"
                          ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-200"
                          : status === "pending"
                          ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg shadow-yellow-200"
                          : "bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg shadow-red-200"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div className="w-full md:w-80">
              <h2 className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2 sm:mb-3">Search</h2>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs sm:text-sm" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-xs sm:text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
              {activeCategory === "pan_detail" && (
                <>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">PAN Number</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Image</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </>
              )}
              {activeCategory === "gstn_detail" && (
                <>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">GSTN Number</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Expiration Date</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Image</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </>
              )}
              {activeCategory === "bank_detail" && (
                <>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Bank Name</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Account Number</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">IFSC</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </>
              )}
              {activeCategory === "fssai_detail" && (
                <>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Account Number</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Expiration Date</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Image</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </>
              )}
              {activeCategory === "restaurant_profile" && (
                <>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Address</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Phone</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading requests...</p>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <svg className="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <p className="text-gray-600 font-medium text-lg">No requests found</p>
                    <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or search criteria</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row) => (
                <tr key={row._id} className="hover:bg-gray-50 transition-colors duration-150">
                  {renderRow(row)}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 p-3 sm:p-4 border-t border-gray-200">
        <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
          Showing <span className="font-medium">{paginatedData.length > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0}</span> to{" "}
          <span className="font-medium">{Math.min(currentPage * rowsPerPage, filteredData.length)}</span> of{" "}
          <span className="font-medium">{filteredData.length}</span> results
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
          >
            Prev
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 touch-manipulation ${
                    currentPage === pageNum
                      ? "bg-blue-500 text-white shadow-md"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2 py-1.5 sm:px-3 md:px-4 sm:py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 touch-manipulation"
          >
            Next
          </button>
        </div>
      </div>
    </div>
      </div>
    </div>
  );
}

export default VendorWiseRequest;
