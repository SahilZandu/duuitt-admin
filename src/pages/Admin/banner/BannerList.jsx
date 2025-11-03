import { useEffect, useState } from "react";
import apiRequest from "@/lib/utils/apiInstance";
import DataTable from "react-data-table-component";
import { mdiPencil, mdiTrashCan } from "@mdi/js";
import Icon from "@mdi/react";
import Button from "@/components/Button/Button";
import { toast } from "react-toastify";
import DeleteModal from "@/components/DeleteModal/DeleteModal";
import OrderDateFormat from "@/helpers/OrderDateFormat";
import BannerModal from "../../../components/Modal/Banner/BannerModal";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

const BannerList = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bannerToDelete, setBannerToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [userPermissions, setUserPermissions] = useState({});
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [bannerToChangeStatus, setBannerToChangeStatus] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewBanner, setPreviewBanner] = useState(null);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/admin/banners");
      setBanners(response?.data?.data || []);
    } catch (err) {
      toast.error("Failed to load banners");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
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

  const handleDeleteClick = (banner) => {
    setBannerToDelete(banner);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!bannerToDelete) return;
    setActionLoading(true);
    try {
      const response = await apiRequest(
        "DELETE",
        `admin/banner/${bannerToDelete._id}`
      );
      if (response?.data?.status === "success") {
        toast.success("Banner deleted successfully");
        fetchBanners();
        setDeleteModalOpen(false);
        setBannerToDelete(null);
      } else {
        toast.error("Failed to delete banner");
      }
    } catch (err) {
      toast.error("Error deleting banner");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddBanner = async (formData) => {
    try {
      const response = await apiRequest("POST", "/admin/banner", formData);
      if (response?.data?.statusCode === 200) {
        toast.success("Banner added successfully");
        fetchBanners();
      } else {
        const errorMsg = response?.data?.message || "Failed to add banner";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err) {
      console.error(err);
      // Only show error toast if it wasn't already shown above
      if (!err.message || err.message === "Failed to add banner") {
        toast.error("Error while adding banner");
      }
      throw err;
    }
  };

  const handleEditClick = async (banner) => {
    try {
      const response = await apiRequest("GET", `/admin/banner/${banner._id}`);
      if (response?.data?.data) {
        setEditingBanner(response.data.data);
        setModalOpen(true);
      } else {
        toast.error("Failed to load banner details");
      }
    } catch (err) {
      toast.error("Error fetching banner details");
    }
  };

  const handleUpdateBanner = async (formData, id) => {
    try {
      formData.append("id", id); // ✅ Fix: append id to FormData
      const response = await apiRequest(
        "POST",
        "/admin/banner/update",
        formData
      );
      if (response?.data?.statusCode === 200) {
        toast.success("Banner updated successfully");
        fetchBanners();
        setEditingBanner(null);
      } else {
        const errorMsg = response?.data?.message || "Failed to update banner";
        toast.error(errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err) {
      console.error(err);
      // Only show error toast if it wasn't already shown above
      if (!err.message || err.message === "Failed to update banner") {
        toast.error("Error while updating banner");
      }
      throw err;
    }
  };

  const handleStatusClick = (banner) => {
    setBannerToChangeStatus(banner);
    setStatusModalOpen(true);
  };

  const handleStatusChange = async () => {
    if (!bannerToChangeStatus) return;
    setActionLoading(true);
    try {
      const newStatus =
        bannerToChangeStatus.status === "active" ? "inactive" : "active";
      const response = await apiRequest(
        "POST",
        `/admin/change-banner-status/${bannerToChangeStatus._id}`,
        { status: newStatus }
      );
      if (response?.data?.status === "success") {
        toast.success(`Banner status changed to ${newStatus}`);
        fetchBanners();
        setStatusModalOpen(false);
        setBannerToChangeStatus(null);
      } else {
        toast.error(
          response?.data?.message || "Failed to change banner status"
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Error while changing banner status");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePreviewClick = (banner) => {
    setPreviewBanner(banner);
    setPreviewModalOpen(true);
  };

  const columns = [
    {
      name: "Sr No",
      selector: (row, index) => index + 1,
    },
    {
      name: "Title",
      selector: (row) => row.title || "N/A",
      sortable: true,
      grow: 1.5,
    },
    {
      name: "Images",
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <div className="flex gap-2 flex-wrap">
            {row.image_urls?.slice(0, 1).map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`banner-${i}`}
                className="w-14 h-14 object-cover rounded cursor-pointer"
                crossOrigin="anonymous"
                onClick={() => handlePreviewClick(row)}
                title="Click to preview"
              />
            ))}
          </div>
          {row.image_size && (
            <span className="text-xs text-gray-600">
              {row.image_size.width} × {row.image_size.height}
            </span>
          )}
        </div>
      ),
      grow: 1.5,
    },
    {
      name: "Created At",
      selector: (row) => OrderDateFormat(row.createdAt),
      sortable: true,
      width: "160px",
    },
    // {
    //   name: "Expires At",
    //   selector: (row) => OrderDateFormat(row.expireAt),
    //   sortable: true,
    //   width: "160px",
    // },
    {
      name: "Status",
      cell: (row) => (
        <button
          onClick={() => handleStatusClick(row)}
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            row.status === "active"
              ? "bg-green-100 text-green-800 hover:bg-green-200"
              : "bg-red-100 text-red-800 hover:bg-red-200"
          }`}
        >
          {row.status === "active" ? "Active" : "Inactive"}
        </button>
      ),
      sortable: true,
      width: "120px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex gap-2">
          {hasPermission(userPermissions, "Banners", "banner_update") && (
            <div
              onClick={() => handleEditClick(row)}
              className="cursor-pointer p-1"
              title="Edit Banner"
            >
              <Icon path={mdiPencil} size={0.8} color="green" />
            </div>
          )}
          {hasPermission(userPermissions, "Banners", "banner_delete") && (
            <div
              onClick={() => handleDeleteClick(row)}
              className="cursor-pointer p-1"
              title="Delete Banner"
            >
              <Icon path={mdiTrashCan} size={0.8} color="red" />
            </div>
          )}
        </div>
      ),
      width: "100px",
    },
  ];

  return (
    <div className="page">
      <div className="page-header mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Banner List</h1>
        {hasPermission(userPermissions, "Banners", "banner_add") && (
          <Button
            onClick={() => {
              setEditingBanner(null);
              setModalOpen(true);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add Banner
          </Button>
        )}
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <DataTable
          columns={columns}
          data={banners}
          progressPending={loading}
          pagination
          paginationPerPage={10}
          highlightOnHover
          noDataComponent={
            <div className="py-4 text-gray-600">No banners found</div>
          }
          paginationRowsPerPageOptions={[10, 25, 50]}
          customStyles={{
            rows: {
              style: {
                borderBottom: "1px solid #e5e7eb",
                fontSize: 14,
              },
            },
            headRow: {
              style: {
                fontWeight: 500,
                fontSize: 16,
                color: "#fff",
                backgroundColor: "#2563eb",
              },
            },
          }}
        />
      </div>

      <BannerModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBanner(null);
        }}
        onSubmit={editingBanner ? handleUpdateBanner : handleAddBanner}
        initialData={editingBanner}
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => {
          setDeleteModalOpen(false);
          setBannerToDelete(null);
        }}
        title="Delete Banner"
        message="Are you sure you want to delete this banner?"
        onDelete={handleDelete}
      />

      <DeleteModal
        isOpen={statusModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => {
          setStatusModalOpen(false);
          setBannerToChangeStatus(null);
        }}
        title="Change Banner Status"
        message={`Are you sure you want to change the banner status to ${
          bannerToChangeStatus?.status === "active" ? "Inactive" : "Active"
        }?`}
        onDelete={handleStatusChange}
        buttonText="Confirm"
      />

      {/* Preview Modal */}
      {previewModalOpen && previewBanner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-4xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setPreviewModalOpen(false);
                setPreviewBanner(null);
              }}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold"
            >
              ×
            </button>

            <h2 className="text-2xl font-semibold mb-6">Banner Preview</h2>

            {/* Banner Content with Background - Mobile View Style */}
            <div
              style={{
                backgroundColor: previewBanner.backgroundColor || "#ffffff",
                color: previewBanner.backgroundColorText || "#000000",
              }}
              className="rounded-lg mb-6 overflow-hidden max-w-[375px] mx-auto shadow-lg"
            >
              {/* Title and Description */}
              <div className="p-4">
                <h3 className="text-lg font-bold mb-2">{previewBanner.title}</h3>
                <p className="text-sm mb-3">{previewBanner.description}</p>
              </div>

              {/* Banner Images */}
              <div className="px-4 pb-3">
                {previewBanner.image_urls?.map((url, i) => (
                  <div key={i} className="relative mb-3">
                    <img
                      src={url}
                      alt={`banner-${i}`}
                      className="w-full rounded-lg"
                      crossOrigin="anonymous"
                    />
                    {previewBanner.image_size && (
                      <span className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                        {previewBanner.image_size.width} × {previewBanner.image_size.height}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Additional Details inside banner area */}
              {previewBanner.additional_details?.length > 0 && (
                <div className="px-4 pb-4">
                  <div className="grid grid-cols-2 gap-3">
                    {previewBanner.additional_details.map((detail, i) => (
                      <div
                        key={i}
                        className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3 text-center"
                      >
                        {detail.image && (
                          <img
                            src={detail.image}
                            alt={detail.name}
                            className={`mb-2 object-cover mx-auto ${
                              detail.box_type === "circle"
                                ? "rounded-full w-12 h-12"
                                : "rounded w-full h-20"
                            }`}
                            crossOrigin="anonymous"
                          />
                        )}
                        <h5 className="font-semibold text-xs mb-1">{detail.name}</h5>
                        <p className="text-[10px] opacity-90 line-clamp-2">{detail.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Meta Information */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-semibold">Status: </span>
                <span
                  className={`px-2 py-1 rounded ${
                    previewBanner.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {previewBanner.status}
                </span>
              </div>
              <div>
                <span className="font-semibold">Created At: </span>
                {OrderDateFormat(previewBanner.createdAt)}
              </div>
              {previewBanner.expireAt && (
                <div>
                  <span className="font-semibold">Expires At: </span>
                  {OrderDateFormat(previewBanner.expireAt)}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                onClick={() => {
                  setPreviewModalOpen(false);
                  setPreviewBanner(null);
                }}
                className="px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BannerList;
