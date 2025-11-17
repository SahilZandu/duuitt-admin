import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { mdiFileDocumentEditOutline } from "@mdi/js";
import Icon from "@mdi/react";
import apiRequest from "../../../lib/utils/apiInstance";
import { fetchUserPermissions } from "../../../utils/permission";

const EditVendorOffer = () => {
  const location = useLocation();
  const navigate = useNavigate(); // Hook at top level
  const queryParams = new URLSearchParams(location.search);
  const offerId = queryParams.get("OfferId");

  const [offers, setOffers] = useState([]);
  const [activeTab, setActiveTab] = useState("active");
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [userPermissions, setUserPermissions] = useState([]); // ✅ Permissions

  const itemsPerPage = 10; // change if needed

  // Fetch offers
  const fetchOffers = async () => {
    if (!offerId) return;
    setLoading(true);
    try {
      const response = await apiRequest("GET", `/offers/vendor/${offerId}`);
      const offersData = Array.isArray(response?.data?.data)
        ? response.data.data
        : [response.data.data];
      setOffers(offersData);
    } catch (error) {
      console.error("Error fetching offers:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load user permissions
  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions?.data || []);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      setUserPermissions([]);
    }
  };

  useEffect(() => {
    fetchOffers();
    loadUserPermissions();
  }, [offerId]);

  // Filter offers by tab and search term
  const filteredOffers = useMemo(() => {
    return offers
      .map((offer) => {
        const filteredVendors = (offer.vendor_list || [])
          .filter((vendor) => {
            const status = vendor.status;
            if (activeTab === "pending") return status === "pending";
            if (activeTab === "active")
              return status === "active" || status === true;
            if (activeTab === "deactivated")
              return status === "deactivate" || status === false;
            return true;
          })
          .filter((vendor) => {
            const restaurant = vendor.restaurant_name?.toLowerCase() || "";
            const vendorId = vendor.vendor_id?.toLowerCase() || "";
            const term = searchTerm.toLowerCase();
            return restaurant.includes(term) || vendorId.includes(term);
          });

        return { ...offer, vendor_list: filteredVendors };
      })
      .filter((offer) => (offer.vendor_list || []).length > 0);
  }, [offers, activeTab, searchTerm]);

  // Pagination
  const totalItems = filteredOffers.reduce(
    (acc, offer) => acc + offer.vendor_list.length,
    0
  );
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginatedOffers = useMemo(() => {
    let allVendors = [];
    filteredOffers.forEach((offer) => {
      offer.vendor_list.forEach((vendor) => {
        allVendors.push({ offer, vendorEntry: vendor });
      });
    });
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return allVendors.slice(start, end);
  }, [filteredOffers, currentPage]);

  // Update vendor status
  const updateOfferStatus = async (
    offerIdToUpdate,
    newStatus,
    vendorIdToUpdate
  ) => {
    try {
      await apiRequest("POST", `/offers/${offerIdToUpdate}/vendor-status`, {
        vendor_id: vendorIdToUpdate,
        status: newStatus,
      });

      setOffers((prev) =>
        prev.map((offer) => {
          if (offer._id === offerIdToUpdate) {
            return {
              ...offer,
              vendor_list: (offer.vendor_list || []).map((v) =>
                v.vendor_id === vendorIdToUpdate
                  ? { ...v, status: newStatus }
                  : v
              ),
            };
          }
          return offer;
        })
      );

      setSelectedOffer(null);
    } catch (error) {
      console.error("Error updating offer status:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      {/* Header with Back Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Vendor Offers</h1>
        <button
          onClick={() => navigate(-1)}
          className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 active:bg-gray-500 transition text-xs sm:text-sm touch-manipulation"
        >
          &larr; Back
        </button>
      </div>

      {/* Tabs */}
      {/* Tabs with counts */}
      <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 border-b pb-2 sm:pb-3">
        {["pending", "active", "deactivated"].map((tab) => {
          // Count vendors for this tab
          const count = offers.reduce((acc, offer) => {
            const filtered = (offer.vendor_list || []).filter((vendor) => {
              if (tab === "pending") return vendor.status === "pending";
              if (tab === "active")
                return vendor.status === "active" || vendor.status === true;
              if (tab === "deactivated")
                return (
                  vendor.status === "deactivate" || vendor.status === false
                );
              return true;
            });
            return acc + filtered.length;
          }, 0);

          // Tab color
          let bgColor = "";
          if (activeTab === tab) {
            if (tab === "pending") bgColor = "bg-yellow-500 text-white shadow-md";
            if (tab === "active") bgColor = "bg-green-500 text-white shadow-md";
            if (tab === "deactivated") bgColor = "bg-red-500 text-white shadow-md";
          } else {
            bgColor = "bg-gray-100 text-gray-700 hover:bg-gray-200";
          }

          return (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
              className={`capitalize px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all touch-manipulation ${bgColor}`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-4 sm:mb-6">
        <input
          type="text"
          placeholder="Search by vendor or restaurant..."
          className="border border-gray-300 rounded-lg px-3 py-2 sm:py-2.5 w-full text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Offer List */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 sm:p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading offers...</p>
          </div>
        ) : paginatedOffers.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <p className="text-gray-500 text-sm sm:text-base">No offers found for this status.</p>
          </div>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="block md:hidden">
              {paginatedOffers.map(({ offer, vendorEntry }, index) => (
                <div
                  key={vendorEntry._id}
                  className="border-b border-gray-200 p-3 sm:p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-medium text-gray-500">
                      #{(currentPage - 1) * itemsPerPage + index + 1}
                    </span>
                    <button
                      onClick={() => setSelectedOffer({ offer, vendorEntry })}
                      className="touch-manipulation"
                      title="Edit Offer"
                    >
                      <Icon
                        path={mdiFileDocumentEditOutline}
                        size={0.8}
                        color="green"
                      />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-xs text-gray-500">Offer: </span>
                      <span className="text-xs sm:text-sm font-medium text-gray-900">{offer.title}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Vendor ID: </span>
                      <span className="text-xs sm:text-sm text-gray-900">{vendorEntry.vendor_id}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Restaurant: </span>
                      <span className="text-xs sm:text-sm text-gray-900">{vendorEntry.restaurant_name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-gray-500">Status: </span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        vendorEntry.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                        vendorEntry.status === "active" ? "bg-green-100 text-green-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {vendorEntry.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-green-600 text-white">
                    <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold">S.No.</th>
                    <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold">Offer Title</th>
                    <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold">Vendor ID</th>
                    <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold">Restaurant Name</th>
                    <th className="text-left p-2 md:p-3 text-xs md:text-sm font-semibold">Vendor Status</th>
                    <th className="p-2 md:p-3 text-xs md:text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedOffers.map(({ offer, vendorEntry }, index) => (
                    <tr
                      key={vendorEntry._id}
                      className="border-b hover:bg-green-50 transition"
                    >
                      <td className="p-2 md:p-3 text-xs md:text-sm text-gray-900">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>
                      <td className="p-2 md:p-3 text-xs md:text-sm text-gray-900">{offer.title}</td>
                      <td className="p-2 md:p-3 text-xs md:text-sm text-gray-600">{vendorEntry.vendor_id}</td>
                      <td className="p-2 md:p-3 text-xs md:text-sm text-gray-900">{vendorEntry.restaurant_name}</td>
                      <td className="p-2 md:p-3">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          vendorEntry.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                          vendorEntry.status === "active" ? "bg-green-100 text-green-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {vendorEntry.status}
                        </span>
                      </td>
                      <td className="p-2 md:p-3 text-center">
                        <button
                          onClick={() => setSelectedOffer({ offer, vendorEntry })}
                          className="cursor-pointer touch-manipulation inline-flex items-center justify-center"
                          title="Edit Offer"
                        >
                          <Icon
                            path={mdiFileDocumentEditOutline}
                            size={1}
                            color="green"
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 p-3 sm:p-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-manipulation"
              >
                Previous
              </button>
              <span className="text-xs sm:text-sm text-gray-600 font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all touch-manipulation"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>

      {/* Status Change Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-3 sm:p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 w-full max-w-md mx-2">
            <h2 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-gray-900">Edit Offer Status</h2>
            <p className="mb-2 font-semibold text-sm sm:text-base text-gray-900">{selectedOffer.offer.title}</p>
            <p className="mb-4 sm:mb-6 text-gray-600 text-xs sm:text-sm">
              Current Status:{" "}
              <strong className="text-gray-900">{selectedOffer.vendorEntry.status}</strong>
            </p>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4">
              <button
                onClick={() =>
                  updateOfferStatus(
                    selectedOffer.offer._id,
                    "active",
                    selectedOffer.vendorEntry.vendor_id
                  )
                }
                className="w-full sm:flex-1 bg-green-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-green-600 active:bg-green-700 transition text-xs sm:text-sm touch-manipulation"
              >
                Activate
              </button>
              <button
                onClick={() =>
                  updateOfferStatus(
                    selectedOffer.offer._id,
                    "deactivate",
                    selectedOffer.vendorEntry.vendor_id
                  )
                }
                className="w-full sm:flex-1 bg-red-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-red-600 active:bg-red-700 transition text-xs sm:text-sm touch-manipulation"
              >
                Deactivate
              </button>
              <button
                onClick={() =>
                  updateOfferStatus(
                    selectedOffer.offer._id,
                    "pending",
                    selectedOffer.vendorEntry.vendor_id
                  )
                }
                className="w-full sm:flex-1 bg-yellow-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-yellow-600 active:bg-yellow-700 transition text-xs sm:text-sm touch-manipulation"
              >
                Pending
              </button>
            </div>

            <button
              onClick={() => setSelectedOffer(null)}
              className="w-full text-center text-gray-600 hover:text-gray-800 hover:underline text-xs sm:text-sm touch-manipulation"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditVendorOffer;
