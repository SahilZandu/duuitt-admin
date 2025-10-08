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
    <div className="p-6">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Vendor Offers</h1>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
        >
          &larr; Back
        </button>
      </div>

      {/* Tabs */}
      {/* Tabs with counts */}
      <div className="flex gap-4 mb-4 border-b pb-2">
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
            if (tab === "pending") bgColor = "bg-yellow-500 text-white";
            if (tab === "active") bgColor = "bg-green-500 text-white";
            if (tab === "deactivated") bgColor = "bg-red-500 text-white";
          } else {
            bgColor = "bg-gray-100 text-gray-700";
          }

          return (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setCurrentPage(1);
              }}
              className={`capitalize px-4 py-2 rounded-t-lg ${bgColor}`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by vendor or restaurant..."
          className="border rounded px-3 py-2 w-full"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* Offer List */}
      <div className="bg-white shadow rounded-lg p-4">
        {loading ? (
          <p className="text-gray-500">Loading offers...</p>
        ) : paginatedOffers.length === 0 ? (
          <p className="text-gray-500">No offers found for this status.</p>
        ) : (
          <>
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-green-600 text-white">
                  <th className="text-left p-2">S.No.</th>
                  <th className="text-left p-2">Offer Title</th>
                  <th className="text-left p-2">Vendor ID</th>
                  <th className="text-left p-2">Restaurant Name</th>
                  <th className="text-left p-2">Vendor Status</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOffers.map(({ offer, vendorEntry }, index) => (
                  <tr
                    key={vendorEntry._id}
                    className="border-b hover:bg-green-50"
                  >
                    <td className="p-2">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="p-2">{offer.title}</td>
                    <td className="p-2">{vendorEntry.vendor_id}</td>
                    <td className="p-2">{vendorEntry.restaurant_name}</td>
                    <td className="p-2">{vendorEntry.status}</td>
                    <td className="p-2 text-center">
                      <button
                        onClick={() => setSelectedOffer({ offer, vendorEntry })}
                        className="cursor-pointer"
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

            {/* Pagination */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>

      {/* Status Change Modal */}
      {selectedOffer && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Edit Offer Status</h2>
            <p className="mb-2 font-semibold">{selectedOffer.offer.title}</p>
            <p className="mb-4 text-gray-600">
              Current Status:{" "}
              <strong>{selectedOffer.vendorEntry.status}</strong>
            </p>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  updateOfferStatus(
                    selectedOffer.offer._id,
                    "active",
                    selectedOffer.vendorEntry.vendor_id
                  )
                }
                className="bg-green-500 text-white px-4 py-2 rounded"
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
                className="bg-red-500 text-white px-4 py-2 rounded"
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
                className="bg-yellow-500 text-white px-4 py-2 rounded"
              >
                Pending
              </button>
            </div>

            <button
              onClick={() => setSelectedOffer(null)}
              className="mt-4 text-gray-600 hover:underline"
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
