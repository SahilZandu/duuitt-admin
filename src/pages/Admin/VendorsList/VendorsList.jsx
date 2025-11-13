import React, { useEffect, useState, useMemo } from "react";
import Button from "@/components/Button/Button";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import DeleteModal from "../../../components/DeleteModal/DeleteModal";
import apiRequest from "@/lib/utils/apiInstance";
import { mdiPencil, mdiTrashCan, mdiMagnify, mdiBlockHelper } from "@mdi/js";
import Icon from "@mdi/react";
import { BeatLoader } from "react-spinners";
import Switcher from "@/components/Switcher/Switcher";
import BlockSuspendModal from "../../../components/Modal/BlockSuspendModal";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

const VendorList = () => {
  const [vendorsData, setVendorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [existingData, setExistingData] = useState([]);
  const [userPermissions, setUserPermissions] = useState({});

  // Delete Vendor Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentVendorId, setCurrentVendorId] = useState(null);

  // Status Change Modal State
  const [blockVendorModalOpen, setBlockVendorModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusVendorId, setStatusVendorId] = useState(null);
  const [newStatus, setNewStatus] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchVendorListing();
    loadUserPermissions();
  }, []);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      setUserPermissions({});
    }
  };

  const fetchVendorListing = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("GET", "/vendor/all");
      const rawData = response?.data?.data || [];
      const formattedData = rawData.map((vendor, index) => ({
        id: vendor._id,
        sr_no: index + 1,
        name: vendor.name || "-",
        email: vendor.email || "-",
        phone: vendor.phone || "-",
        restaurant_name: vendor.restaurant?.[0]?.name || "-",
        is_active: vendor.is_active,
        is_blocked: vendor.is_blocked,
        blocked_reason: vendor.blocked_reason || "-",
        is_suspended: vendor.is_suspended,
        suspended_reason: vendor.suspended_reason || "-",
      }));
      setVendorsData(formattedData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Filter vendors based on search text
  const filteredVendors = useMemo(() => {
    if (!searchText) return vendorsData;

    return vendorsData.filter((vendor) => {
      const searchLower = searchText.toLowerCase();
      return (
        vendor.name.toLowerCase().includes(searchLower) ||
        vendor.email.toLowerCase().includes(searchLower) ||
        vendor.phone?.toString().toLowerCase().includes(searchLower) ||
        vendor.restaurant_name.toLowerCase().includes(searchLower)
      );
    });
  }, [vendorsData, searchText]);

  const handleAddVendor = () => {
    navigate("/vendors/add-vendor");
  };

  const handleDeleteVendorModal = (id) => {
    setCurrentVendorId(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteVendor = async () => {
    setActionLoading(true);
    try {
      const response = await apiRequest("POST", `/vendor/delete`, {
        vendor_id: currentVendorId,
      });
      if (response?.data?.statusCode === 200) {
        toast.success(response?.data?.message);
        setVendorsData((prevData) =>
          prevData.filter((vendor) => vendor.id !== currentVendorId)
        );
        setDeleteModalOpen(false);
      }
    } catch (error) {
      console.error("Error deleting vendor:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusToggle = (vendorID, status) => {
    setStatusVendorId(vendorID);
    setNewStatus(status);
    setStatusModalOpen(true);
  };

  const confirmStatusChange = async () => {
    setActionLoading(true);
    try {
      const response = await apiRequest("POST", "/vendor/update-status", {
        vendor_id: statusVendorId,
        status: newStatus,
      });

      if (response?.data?.statusCode === 200) {
        toast.success(response?.data?.message);
        setVendorsData((prevData) =>
          prevData.map((vendor) =>
            vendor.id === statusVendorId
              ? { ...vendor, is_active: newStatus }
              : vendor
          )
        );
        setStatusModalOpen(false);
      }
    } catch (error) {
      console.error("Error toggling status:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchText("");
  };

  const handleBlockVendor = (row) => {
    setCurrentVendorId(row.id);
    setExistingData(row);
    setBlockVendorModalOpen(true);
  };

  const columns = [
    {
      name: "Sr. No",
      selector: (row) => row.sr_no,
      sortable: true,
      width: "80px",
      omit: window.innerWidth < 768,
    },
    {
      name: "Name",
      selector: (row) => row.name,
      sortable: true,
      grow: 1,
    },
    {
      name: "Email",
      selector: (row) => row.email,
      omit: window.innerWidth < 1024,
      grow: 1.5,
    },
    {
      name: "Phone",
      selector: (row) => row.phone,
      omit: window.innerWidth < 640,
    },
    {
      name: "Restaurant",
      selector: (row) => row.restaurant_name,
      omit: window.innerWidth < 1280,
    },
    {
      name: "Account",
      cell: (row) => {
        if (row.is_blocked) {
          return (
            <span className="text-red-500 font-semibold text-xs sm:text-sm">
              Blocked
            </span>
          );
        } else if (row.is_suspended) {
          return (
            <span className="text-yellow-500 font-semibold text-xs sm:text-sm">
              Suspended
            </span>
          );
        } else {
          return (
            <span className="text-green-500 font-semibold text-xs sm:text-sm">
              Active
            </span>
          );
        }
      },
      omit: window.innerWidth < 768,
    },
    {
      name: "Reason",
      cell: (row) => {
        let reason = "-";
        if (row.is_blocked)
          reason = row?.blocked_reason || "No reason provided";
        else if (row.is_suspended)
          reason = row?.suspended_reason || "No reason provided";

        const maxLength = window.innerWidth < 768 ? 10 : 15;
        return reason.length > maxLength ? (
          <span title={reason} className="text-xs sm:text-sm">
            {reason.slice(0, maxLength)}...
          </span>
        ) : (
          <span className="text-xs sm:text-sm">{reason}</span>
        );
      },
      omit: window.innerWidth < 1024,
    },
    {
      name: "Status",
      cell: (row) => {
        if (!hasPermission(userPermissions, "Vendors", "vendor_update")) {
          return (
            <span
              className={`font-semibold text-xs sm:text-sm ${
                row.is_active ? "text-green-500" : "text-red-500"
              }`}
            >
              {row.is_active ? "Active" : "Inactive"}
            </span>
          );
        }
        return (
          <Switcher
            initial={row.is_active}
            onClick={(newStatus) => handleStatusToggle(row.id, newStatus)}
          />
        );
      },
      width: "100px",
    },
    {
      name: "Actions",
      cell: (row) => {
        const handleBlockClick = () => {
          handleBlockVendor(row);
        };

        return (
          <div className="flex gap-2 sm:gap-3 flex-wrap">
            {hasPermission(userPermissions, "Vendors", "vendor_update") && (
              <div
                onClick={() =>
                  navigate(`/vendors/add-vendor?edit=true&&editId=${row.id}`)
                }
                className="cursor-pointer"
              >
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  color="green"
                  className="sm:w-6 sm:h-6"
                />
              </div>
            )}
            {hasPermission(userPermissions, "Vendors", "vendor_delete") && (
              <div
                onClick={() => handleDeleteVendorModal(row.id)}
                className="cursor-pointer"
              >
                <Icon
                  path={mdiTrashCan}
                  size={0.8}
                  color="red"
                  className="sm:w-6 sm:h-6"
                />
              </div>
            )}
            {hasPermission(
              userPermissions,
              "Vendors",
              "vendor_block_suspended"
            ) && (
              <div onClick={handleBlockClick} className="cursor-pointer">
                <Icon
                  path={mdiBlockHelper}
                  size={0.8}
                  color="#f59e0b"
                  title="Block Suspended Vendor"
                  className="sm:w-6 sm:h-6"
                />
              </div>
            )}
            {hasPermission(
              userPermissions,
              "Vendors",
              "vendor_request_list"
            ) && (
              <div
                onClick={() =>
                  navigate(`vendor-wise-requests-list?vendorId=${row.id}`)
                }
                className="cursor-pointer"
              >
                <Icon
                  path={mdiMagnify}
                  size={0.8}
                  color="#4CAF50"
                  title="View Requests"
                  className="sm:w-6 sm:h-6"
                />
              </div>
            )}
          </div>
        );
      },
      width: "150px",
      right: true,
    },
  ];

  if (loading) {
    return (
      <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
        <BeatLoader color="#4CAF50" size={15} />
      </div>
    );
  }

  return (
    <>
      <div className="page px-2 sm:px-4 lg:px-6">
        {/* Header */}
        <div className="page-header mb-4 sm:mb-7 flex flex-col sm:flex-row gap-4 sm:gap-0">
          <div className="flex-auto">
            <h1 className="text-xl sm:text-2xl 2xl:text-[32px] font-semibold text-left mb-0">
              Vendor List
            </h1>
          </div>
          {hasPermission(userPermissions, "Vendors", "vendor_add") && (
            <div className="flex-initial">
              <Button
                onClick={handleAddVendor}
                className="w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-green-600 text-white text-sm sm:text-base rounded-md hover:bg-green-700 transition"
              >
                Add Vendor
              </Button>
            </div>
          )}
        </div>

        {/* Search Filter */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
          <div className="relative flex-1 min-w-full sm:min-w-[300px]">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Icon path={mdiMagnify} size={0.8} color="#6b7280" />
            </div>
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full sm:w-2/5 pl-10 pr-4 py-2 text-sm sm:text-base border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
            />
          </div>
          <div className="flex gap-2 sm:gap-4 items-center flex-wrap">
            {searchText && (
              <Button
                onClick={handleClearSearch}
                className="px-4 py-2 text-sm sm:text-base bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
              >
                Clear
              </Button>
            )}
            <div className="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
              Showing {filteredVendors.length} of {vendorsData.length} vendors
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto -mx-2 sm:mx-0">
          <DataTable
            columns={columns}
            data={filteredVendors}
            pagination
            paginationPerPage={25}
            highlightOnHover
            responsive
            dense={window.innerWidth < 640}
            noDataComponent={
              <div className="py-6 sm:py-8 text-gray-600 text-sm sm:text-base text-center">
                {searchText
                  ? `No vendors found matching "${searchText}"`
                  : "No vendors found"}
              </div>
            }
            paginationRowsPerPageOptions={[10, 25, 50]}
            paginationComponentOptions={{
              rowsPerPageText:
                window.innerWidth < 640 ? "Rows:" : "Rows per page:",
              rangeSeparatorText: "of",
            }}
            customStyles={{
              table: {
                style: {
                  minWidth: window.innerWidth < 640 ? "100%" : "800px",
                },
              },
              rows: {
                style: {
                  borderBottom: "1px solid #e5e7eb",
                  fontSize: window.innerWidth < 640 ? "12px" : "14px",
                  minHeight: window.innerWidth < 640 ? "48px" : "56px",
                  paddingLeft: "8px",
                  paddingRight: "8px",
                },
              },
              headRow: {
                style: {
                  fontWeight: 500,
                  fontSize:
                    window.innerWidth < 640
                      ? "13px"
                      : window.innerWidth < 1024
                      ? "15px"
                      : "18px",
                  color: "#fff",
                  backgroundColor: "green",
                  minHeight: window.innerWidth < 640 ? "44px" : "56px",
                  paddingLeft: "8px",
                  paddingRight: "8px",
                },
              },
              headCells: {
                style: {
                  paddingLeft: "8px",
                  paddingRight: "8px",
                },
              },
              cells: {
                style: {
                  paddingLeft: "8px",
                  paddingRight: "8px",
                },
              },
              pagination: {
                style: {
                  fontSize: window.innerWidth < 640 ? "12px" : "14px",
                  minHeight: window.innerWidth < 640 ? "48px" : "56px",
                },
              },
            }}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => setDeleteModalOpen(false)}
        title="Delete Vendor"
        message="Are you sure you want to delete this vendor?"
        onDelete={handleDeleteVendor}
      />

      {/* Status Change Confirmation Modal */}
      <DeleteModal
        isOpen={statusModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => setStatusModalOpen(false)}
        title="Change Vendor Status"
        buttonText={`Update`}
        message={`Are you sure you want to ${
          newStatus ? "activate" : "deactivate"
        } this vendor?`}
        onDelete={confirmStatusChange}
      />

      {/* Block/Suspend Modal */}
      {blockVendorModalOpen && (
        <BlockSuspendModal
          isOpen={blockVendorModalOpen}
          onClose={() => {
            setBlockVendorModalOpen(false);
            fetchVendorListing();
          }}
          entityId={currentVendorId}
          entityType="vendor"
          existingData={existingData}
        />
      )}
    </>
  );
};

export default VendorList;
