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
      if (response?.data?.status === "success") {
        toast.success("Banner added successfully");
        fetchBanners();
        setModalOpen(false);
      } else {
        toast.error(response?.data?.message || "Failed to add banner");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error while adding banner");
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
      if (response?.data?.status === "success") {
        toast.success("Banner updated successfully");
        fetchBanners();
        setModalOpen(false);
        setEditingBanner(null);
      } else {
        toast.error(response?.data?.message || "Failed to update banner");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error while updating banner");
    }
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
        <div className="flex gap-2 flex-wrap">
          {row.image_urls?.slice(0, 3).map((url, i) => (
            <img
              key={i}
              src={url}
              alt={`banner-${i}`}
              className="w-14 h-14 object-cover rounded"
              crossOrigin="anonymous"
            />
          ))}
        </div>
      ),
      grow: 2,
    },
    {
      name: "Created At",
      selector: (row) => OrderDateFormat(row.createdAt),
      sortable: true,
      width: "160px",
    },
    {
      name: "Expires At",
      selector: (row) => OrderDateFormat(row.expireAt),
      sortable: true,
      width: "160px",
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
    </div>
  );
};

export default BannerList;
