import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../../../lib/utils/apiInstance";
import DataTable from "react-data-table-component";
import Icon from "@mdi/react";
import {
  mdiFileDocumentEditOutline,
  mdiPencil,
  mdiSquareEditOutline,
  mdiTrashCan,
} from "@mdi/js";
import { toast } from "react-toastify";
import Button from "@/components/Button/Button";
import AddEditOffer from "../../../components/Modal/Offers/AddEditOffer";
import OrderDateFormat from "../../../helpers/OrderDateFormat";
import DeleteModal from "../../../components/DeleteModal/DeleteModal";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

const Coupons = () => {
  const [offers, setOfferlisting] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [couponToEdit, setCouponToEdit] = useState(null);

  // Delete modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [userPermissions, setUserPermissions] = useState({});

  const navigate = useNavigate();

  const fetchCoupons = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiRequest("POST", "/offers/all");
      console.log("Coupons Data:", response.data);
      setOfferlisting(response?.data?.data || []);
    } catch (err) {
      console.error("Error fetching coupons:", err);
      setError("Failed to fetch coupons. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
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

  // Open delete modal
  const handleDeleteClick = (coupon) => {
    setCouponToDelete(coupon);
    setDeleteModalOpen(true);
  };

  // Actual delete function called by the modal
  const handleDeleteCoupon = async () => {
    if (!couponToDelete) return;

    setActionLoading(true);
    try {
      console.log("Deleting coupon with id:", couponToDelete._id);
      const response = await apiRequest(
        "DELETE",
        `/offers/${couponToDelete._id}`
      );

      if (
        response?.data?.status === "success" ||
        response?.data?.statusCode === 200
      ) {
        toast.success("Coupon deleted successfully");
        fetchCoupons(); // Refresh the list
        setDeleteModalOpen(false);
        setCouponToDelete(null);
      } else {
        toast.error(response?.data?.message || "Failed to delete coupon");
      }
    } catch (err) {
      console.error("Error deleting coupon:", err);
      toast.error("Failed to delete coupon");
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditCoupon = (coupon) => {
    setCouponToEdit(coupon);
    setIsModalOpen(true);
  };

  // Compact table columns - only essential info
  const columns = [
    {
      name: "Sr No",
      selector: (row, index) => index + 1,
      sortable: true,
      width: "60px",
    },
    {
      name: "Title",
      selector: (row) => row.title || "N/A",
      sortable: true,
    },
    {
      name: "Code",
      selector: (row) => row.referral_code || "N/A",
      sortable: true,
    },
    {
      name: "Discount Type",
      selector: (row) => row.discount_type || "N/A",
      sortable: true,
    },
    {
      name: "Discount",
      selector: (row) => (row.discount_price ? `${row.discount_price}` : "N/A"),
      sortable: true,
    },
    {
      name: "Min Order Value",
      selector: (row) => row.usage_conditions?.min_order_value || "N/A",
    },
    {
      name: "First Order of Day",
      selector: (row) =>
        row.usage_conditions?.first_order_of_day ? "Yes" : "No",
    },
    {
      name: "New Users Only",
      selector: (row) => (row.usage_conditions?.new_users_only ? "Yes" : "No"),
      width: "140px",
    },

    {
      name: "Expiry Date",
      selector: (row) =>
        row.usage_conditions?.valid_until
          ? OrderDateFormat(row.usage_conditions.valid_until)
          : "N/A",
      width: "170px",
    },
    {
      name: "Created",
      selector: (row) => OrderDateFormat(row.createdAt),
      sortable: true,
      width: "160px",
    },
    {
      name: "Status",
      cell: (row) => (
        <span
          className={`px-2 py-1 rounded text-white text-xs ${
            row.status === true || row.status === "true"
              ? "bg-green-500"
              : "bg-red-500"
          }`}
        >
          {row.status === true || row.status === "true" ? "Active" : "Inactive"}
        </span>
      ),
      sortable: true,
      width: "100px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex gap-2">
          {hasPermission(userPermissions, "Coupons", "coupon_update") && (
            <div
              onClick={() => handleEditCoupon(row)}
              className="cursor-pointer p-1"
              title="Edit Coupon"
            >
              <Icon path={mdiPencil} size={0.8} color="green" />
            </div>
          )}
          {hasPermission(userPermissions, "Coupons", "coupon_delete") && (
            <div
              onClick={() => handleDeleteClick(row)}
              className="cursor-pointer p-1"
              title="Delete Coupon"
            >
              <Icon path={mdiTrashCan} size={0.8} color="red" />
            </div>
          )}
          {hasPermission(
            userPermissions,
            "Coupons",
            "coupon_vendor_offer_list"
          ) && (
            <div
              onClick={() => navigate(`/offers/vendor-wise?OfferId=${row._id}`)}
              className="cursor-pointer"
              title="Edit Vendor Offer"
            >
              <Icon path={mdiFileDocumentEditOutline} size={1} color="green" />
            </div>
          )}
        </div>
      ),
      width: "150px",
    },
  ];

  const handleAddCoupon = () => {
    setCouponToEdit(null); // Clear any existing coupon data for add mode
    setIsModalOpen(true);
  };

  // Details Modal Component
  const DetailsModal = ({ isOpen, onClose, coupon }) => {
    if (!isOpen || !coupon) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
        <div className="bg-white rounded-lg p-3 sm:p-4 md:p-6 max-w-2xl w-full mx-2 sm:mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <h2 className="text-base sm:text-lg md:text-xl font-semibold">Coupon Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl touch-manipulation w-8 h-8 flex items-center justify-center"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 md:gap-4 text-xs sm:text-sm">
            <div>
              <strong className="text-gray-700">Title:</strong> <span className="text-gray-900">{coupon.title || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Coupon Code:</strong> <span className="text-gray-900">{coupon.referral_code || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Discount:</strong>{" "}
              <span className="text-gray-900">
                {coupon.discount_price
                  ? `${coupon.discount_price}${
                      coupon.discount_type === "price" ? " ₹" : " %"
                    }`
                  : "N/A"}
              </span>
            </div>
            <div>
              <strong className="text-gray-700">Expires At:</strong>{" "}
              <span className="text-gray-900">{OrderDateFormat(coupon.usage_conditions?.valid_until)}</span>
            </div>
            <div>
              <strong className="text-gray-700">Min Order Value:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.min_order_value || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">New Users Only:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.new_users_only ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">One-time per User:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.one_time_per_user ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">First Order of Day:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.first_order_of_day ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Delivery Only:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.delivery_only ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Pickup Only:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.pickup_only ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Specific Category:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.specific_category || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Time Window Start:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.time_window_start || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Time Window End:</strong>{" "}
              <span className="text-gray-900">{coupon.usage_conditions?.time_window_end || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Vendor Specific:</strong>{" "}
              <span className="text-gray-900">{coupon.is_vendor_specific ? "Yes" : "No"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Restaurant ID:</strong> <span className="text-gray-900">{coupon.restaurant_id || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Vendor ID:</strong> <span className="text-gray-900">{coupon.vendor_id || "N/A"}</span>
            </div>
            <div>
              <strong className="text-gray-700">Status:</strong>
              <span
                className={`ml-2 px-2 py-0.5 sm:py-1 rounded text-white text-[10px] sm:text-xs ${
                  coupon.status === true || coupon.status === "true"
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
              >
                {coupon.status === true || coupon.status === "true"
                  ? "Active"
                  : "Inactive"}
              </span>
            </div>
          </div>

          <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
            <Button
              onClick={() => {
                onClose();
                handleEditCoupon(coupon);
              }}
              className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 active:bg-green-800 transition text-xs sm:text-sm touch-manipulation"
            >
              Edit Coupon
            </Button>
            <Button
              onClick={onClose}
              className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 active:bg-gray-700 transition text-xs sm:text-sm touch-manipulation"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <p className="mt-4 text-gray-600 text-sm sm:text-base">Loading coupons...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center min-h-screen px-4">
      <p className="text-red-500 text-sm sm:text-base text-center">{error}</p>
    </div>
  );

  return (
    <div className="page px-3 sm:px-4 md:px-6 py-4 sm:py-6">
      <div className="page-header mb-4 sm:mb-6 md:mb-7 flex flex-col sm:flex-row flex-wrap justify-between items-start sm:items-center gap-3 sm:gap-4">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold">Coupons List</h1>
        <div className="w-full sm:w-auto">
          {hasPermission(userPermissions, "Coupons", "coupon_add") && (
            <Button
              onClick={handleAddCoupon}
              className="flex items-center justify-center w-full sm:w-auto px-3 sm:px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 active:bg-green-800 transition text-xs sm:text-sm touch-manipulation"
            >
              Add Coupon
            </Button>
          )}
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <DataTable
          columns={columns}
          data={offers}
          progressPending={loading}
          pagination
          paginationPerPage={25}
          highlightOnHover
          responsive
          noDataComponent={
            <div className="py-8 sm:py-12 text-center">
              <svg className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="mt-4 text-gray-600 text-sm sm:text-base">No coupons found</p>
            </div>
          }
          paginationRowsPerPageOptions={[10, 25, 50]}
          paginationComponentOptions={{
            rowsPerPageText: "Rows per page:",
            rangeSeparatorText: "of",
          }}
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
                WebkitOverflowScrolling: "touch",
              },
            },
            rows: {
              style: {
                borderBottom: "1px solid #e5e7eb",
                fontSize: "12px",
                minHeight: "48px",
                "@media (min-width: 640px)": {
                  fontSize: "13px",
                  minHeight: "52px",
                },
                "@media (min-width: 768px)": {
                  fontSize: "14px",
                  minHeight: "56px",
                },
              },
            },
            headRow: {
              style: {
                fontWeight: 500,
                fontSize: "12px",
                color: "#fff",
                backgroundColor: "green",
                width: "100%",
                minHeight: "44px",
                "@media (min-width: 640px)": {
                  fontSize: "14px",
                  minHeight: "48px",
                },
                "@media (min-width: 768px)": {
                  fontSize: "16px",
                  minHeight: "52px",
                },
              },
            },
            headCells: {
              style: {
                paddingLeft: "8px",
                paddingRight: "8px",
                "@media (min-width: 640px)": {
                  paddingLeft: "12px",
                  paddingRight: "12px",
                },
                "@media (min-width: 768px)": {
                  paddingLeft: "16px",
                  paddingRight: "16px",
                },
              },
            },
            cells: {
              style: {
                paddingLeft: "8px",
                paddingRight: "8px",
                "@media (min-width: 640px)": {
                  paddingLeft: "12px",
                  paddingRight: "12px",
                },
                "@media (min-width: 768px)": {
                  paddingLeft: "16px",
                  paddingRight: "16px",
                },
              },
            },
            pagination: {
              style: {
                borderTop: "1px solid #e5e7eb",
                padding: "12px 8px",
                fontSize: "11px",
                "@media (min-width: 640px)": {
                  padding: "16px 12px",
                  fontSize: "12px",
                },
                "@media (min-width: 768px)": {
                  padding: "16px 16px",
                  fontSize: "13px",
                },
              },
              pageButtonsStyle: {
                height: "32px",
                minWidth: "32px",
                padding: "4px 6px",
                margin: "0 2px",
                fontSize: "11px",
                "@media (min-width: 640px)": {
                  height: "34px",
                  minWidth: "34px",
                  padding: "4px 7px",
                  margin: "0 3px",
                  fontSize: "12px",
                },
                "@media (min-width: 768px)": {
                  height: "36px",
                  minWidth: "36px",
                  padding: "4px 8px",
                  margin: "0 4px",
                  fontSize: "13px",
                },
              },
            },
          }}
        />

        {/* Add/Edit Modal */}
        <AddEditOffer
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setCouponToEdit(null);
            fetchCoupons(); // Refresh the list after modal closes
          }}
          coupon={couponToEdit} // Pass the coupon data for editing
          className="py-1"
        />

        {/* Delete Modal */}
        <DeleteModal
          isOpen={deleteModalOpen}
          actionLoading={actionLoading}
          setActionLoading={setActionLoading}
          onRequestClose={() => {
            setDeleteModalOpen(false);
            setCouponToDelete(null);
          }}
          title="Delete Coupon"
          message={`Are you sure you want to delete the coupon "${
            couponToDelete?.title || "this coupon"
          }"? This action cannot be undone.`}
          onDelete={handleDeleteCoupon}
        />
      </div>
    </div>
  );
};

export default Coupons;
