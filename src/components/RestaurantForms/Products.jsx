import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import Icon from "@mdi/react";
import { mdiPencil, mdiPlus, mdiTrashCan } from "@mdi/js";
import { toast } from "react-toastify";
import apiRequest from "../../lib/utils/apiInstance";
import Switcher from "@/components/Switcher/Switcher";
import AddProductModal from "../Modal/Product/AddProductModal";
import AddMultipleProduct from "../Modal/Product/AddMultipleProduct";
import AddProductGroup from "../Modal/Product/AddProductGroup";
import DeleteModal from "../DeleteModal/DeleteModal";
import { fetchUserPermissions, hasPermission } from "../../utils/permission";

const Products = ({ formData, restaurant_id }) => {
  const [dish, setDish] = useState([]);
  const [groups, setGroups] = useState([]);
  const [vendor_id, setVendorId] = useState(formData.vendor_id || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showGroups, setShowGroups] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);

  const [editProductData, setEditProductData] = useState(null);
  const [editProductGroupData, setEditProductGroupData] = useState(null);

  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isAddMultipleProductModalOpen, setIsAddMultipleProductModalOpen] =
    useState(false);
  const [isAddProductGroupModalOpen, setIsAddProductGroupModalOpen] =
    useState(false);

  const [userPermissions, setUserPermissions] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    if (restaurant_id) {
      fetchDish();
    }
    loadUserPermissions();
  }, [restaurant_id, vendor_id]);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      setUserPermissions({});
    }
  };

  const fetchDish = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/dish-item/all", {
        restaurant_id,
      });
      setDish(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch dish items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/food-item/category/all", {
        restaurant_id,
      });
      setGroups(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch product groups. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleListing = () => {
    if (!showGroups) fetchGroups();
    setShowGroups(!showGroups);
  };

  // ✅ Permission-based checks
  const canViewProducts = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_products_view"
  );
  const canAddProduct = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_products_add"
  );
  const canEditProduct = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_products_edit"
  );
  const canDeleteProduct = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_products_delete"
  );
  const canChangeStatus = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_products_status"
  );
  const canViewGroups = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_groups_view"
  );
  const canEditGroups = hasPermission(
    userPermissions,
    "Restaurants List",
    "restaurant_groups_edit"
  );

  const handleInStockToggle = async (id, newInStock, restaurant_id) => {
    if (!canChangeStatus) return toast.error("Permission denied.");
    try {
      const formData = new FormData();
      formData.append("restaurant_id", restaurant_id);
      formData.append("dish_item_id", id);
      formData.append("in_stock", newInStock);
      const response = await apiRequest("POST", "/food-item/update", formData);
      if (response.status === 200 || response.status === 201) {
        toast.success(response?.message || "In-stock status updated");
        fetchDish();
      } else {
        toast.error(response?.message || "Failed to update status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong.");
    }
  };

  const handleStatusToggle = async (id, status, restaurant_id) => {
    if (!canChangeStatus) return toast.error("Permission denied.");
    try {
      const formData = new FormData();
      formData.append("restaurant_id", restaurant_id);
      formData.append("dish_item_id", id);
      formData.append("status", status);
      const response = await apiRequest("POST", "/food-item/update", formData);
      if (response.status === 200 || response.status === 201) {
        toast.success("Product status updated successfully");
        fetchDish();
      } else {
        toast.error(response?.message || "Failed to update product status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    }
  };

  const handleGroupStatusToggle = async (id, status, restaurant_id, name) => {
    if (!canEditGroups) return toast.error("Permission denied.");
    try {
      const payload = { restaurant_id, status, category_id: id, name };
      const response = await apiRequest(
        "POST",
        "/food-item/category/update",
        payload
      );
      if (response?.statusCode === 200 || response?.status === 201) {
        toast.success("Group status updated");
        fetchGroups();
      } else {
        toast.error(response?.message || "Failed to update group status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    }
  };

  const handleEdit = (row) => {
    if (!canEditProduct) return toast.error("Permission denied.");
    setEditProductData(row);
    setIsAddProductModalOpen(true);
  };

  const handleEditGroup = (row) => {
    if (!canEditGroups) return toast.error("Permission denied.");
    setEditProductGroupData(row);
    setIsAddProductGroupModalOpen(true);
  };

  const handleDeleteProductModal = (id, restaurantId) => {
    if (!canDeleteProduct) return toast.error("Permission denied.");
    setSelectedProductId(id);
    setSelectedRestaurantId(restaurantId);
    setDeleteModalOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!canDeleteProduct) return toast.error("Permission denied.");
    setActionLoading(true);
    try {
      const response = await apiRequest("POST", "/food-item/delete", {
        dish_item_id: selectedProductId,
        restaurant_id: selectedRestaurantId,
      });
      if (response.status === 200 || response.status === 201) {
        toast.success("Product deleted successfully");
        fetchDish();
        setDeleteModalOpen(false);
      } else {
        toast.error(response?.message || "Failed to delete product");
      }
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { name: "Sr. no", selector: (row, index) => index + 1, sortable: true },
    { name: "Dish", selector: (row) => row.name, sortable: true },
    {
      name: "Selling Price",
      selector: (row) => row?.selling_price,
      sortable: true,
    },
    {
      name: "Image",
      selector: (row) =>
        row?.image ? (
          <img
            src={row.image}
            alt="Dish"
            className="w-16 h-16 rounded-md object-cover"
          />
        ) : null,
    },
    {
      name: "In Stock",
      cell: (row) =>
        canChangeStatus ? (
          <Switcher
            initial={row.in_stock}
            onClick={(newVal) =>
              handleInStockToggle(row._id, newVal, row.restaurant_id)
            }
          />
        ) : row.in_stock ? (
          "Yes"
        ) : (
          "No"
        ),
    },
    {
      name: "Status",
      cell: (row) =>
        canChangeStatus ? (
          <Switcher
            initial={row.status}
            onClick={(newVal) =>
              handleStatusToggle(row._id, newVal, row.restaurant_id)
            }
          />
        ) : row.status ? (
          "Active"
        ) : (
          "Inactive"
        ),
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex gap-3">
          {canEditProduct && (
            <div onClick={() => handleEdit(row)} className="cursor-pointer">
              <Icon path={mdiPencil} size={1} color="green" />
            </div>
          )}
          {canDeleteProduct && (
            <div
              onClick={() =>
                handleDeleteProductModal(row._id, row.restaurant_id)
              }
              className="cursor-pointer"
            >
              <Icon path={mdiTrashCan} size={1} color="red" />
            </div>
          )}
        </div>
      ),
    },
  ];

  const groupColumns = [
    { name: "Sr. no", selector: (row, index) => index + 1, sortable: true },
    { name: "Name", selector: (row) => row.name, sortable: true },
    {
      name: "Status",
      cell: (row) =>
        canEditGroups ? (
          <Switcher
            initial={row.status}
            onClick={(newVal) =>
              handleGroupStatusToggle(
                row._id,
                newVal,
                row.restaurant_id,
                row.name
              )
            }
          />
        ) : row.status ? (
          "Active"
        ) : (
          "Inactive"
        ),
    },
    {
      name: "Actions",
      cell: (row) =>
        canEditGroups && (
          <div onClick={() => handleEditGroup(row)} className="cursor-pointer">
            <Icon path={mdiPencil} size={1} color="green" />
          </div>
        ),
    },
  ];

  if (!canViewProducts) {
    return (
      <p className="text-red-600 font-semibold text-center py-8">
        You don't have permission to view products.
      </p>
    );
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="page">
      <div className="page-header mb-7 flex flex-wrap justify-between items-center">
        <span className="text-xl font-semibold"></span>
        <div className="flex-initial px-2">
          {canAddProduct && (
            <button
              type="button"
              onClick={() => setIsAddProductModalOpen(true)}
              className="border border-gray-700 hover:bg-green-500 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
            >
              Add Product
            </button>
          )}
          {canAddProduct && (
            <button
              type="button"
              onClick={() => setIsAddMultipleProductModalOpen(true)}
              className="border border-gray-700 hover:bg-green-500 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
            >
              Add Multiple Products
            </button>
          )}
          {canViewGroups && (
            <button
              type="button"
              onClick={() => setIsAddProductGroupModalOpen(true)}
              className="border border-gray-700 hover:bg-green-500 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
            >
              Add Product Group
            </button>
          )}
          {canViewGroups && (
            <button
              type="button"
              onClick={toggleListing}
              className="border border-gray-700 hover:bg-green-500 hover:text-white font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
            >
              {showGroups ? "Show Product Listing" : "Product Group Listing"}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {showGroups ? (
          <DataTable
            columns={groupColumns}
            data={groups}
            pagination
            paginationPerPage={25}
            highlightOnHover
          />
        ) : (
          <DataTable
            columns={columns}
            data={dish}
            pagination
            paginationPerPage={25}
            highlightOnHover
          />
        )}
      </div>

      <AddProductModal
        isOpen={isAddProductModalOpen}
        handleAddProductSubmit={() => {
          setIsAddProductModalOpen(false);
          fetchDish();
        }}
        restaurant_id={restaurant_id}
        vendor_id={vendor_id}
        editData={editProductData}
        onClose={() => {
          setIsAddProductModalOpen(false);
          setEditProductData(null);
        }}
      />

      <AddMultipleProduct
        isOpen={isAddMultipleProductModalOpen}
        onClose={() => setIsAddMultipleProductModalOpen(false)}
        handleAddMultipleProductSubmit={() => {
          setIsAddMultipleProductModalOpen(false);
          fetchDish();
        }}
        restaurant_id={restaurant_id}
        vendor_id={vendor_id}
      />

      <AddProductGroup
        isOpen={isAddProductGroupModalOpen}
        onClose={() => {
          setIsAddProductGroupModalOpen(false);
          setEditProductGroupData(null);
        }}
        handleAddgroupSubmit={() => {
          setIsAddProductGroupModalOpen(false);
          fetchGroups();
        }}
        restaurant_id={restaurant_id}
        vendor_id={vendor_id}
        editGroupData={editProductGroupData}
      />

      <DeleteModal
        isOpen={deleteModalOpen}
        actionLoading={actionLoading}
        setActionLoading={setActionLoading}
        onRequestClose={() => setDeleteModalOpen(false)}
        title="Delete Product"
        message="Are you sure you want to delete this product?"
        onDelete={handleDeleteProduct}
      />
    </div>
  );
};

export default Products;
