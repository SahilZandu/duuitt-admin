import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiPlus, mdiTrashCan } from '@mdi/js';
import { toast } from 'react-toastify';
import apiRequest from '../../lib/utils/apiInstance';
import Switcher from '@/components/Switcher/Switcher';
import CategoryModal from '../Modal/Dish/CategoryModal';
import AddProductModal from '../Modal/Product/AddProductModal';
import AddMultipleProduct from '../Modal/Product/AddMultipleProduct';
import AddProductGroup from '../Modal/Product/AddProductGroup';
import DeleteModal from '../DeleteModal/DeleteModal';


const Products = ({ formData, restaurant_id }) => {
    const [dish, setDish] = useState([]);
    const [actionLoading, setActionLoading] = useState(false);
    const [vendor_id, setVendorId] = useState(formData.vendor_id || "");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
    const [isAddMultipleProductModalOpen, setIsAddMultipleProductModalOpen] = useState(false);
    const [isAddProductGroupModalOpen, setIsAddProductGroupModalOpen] = useState(false);
    const [showGroups, setShowGroups] = useState(false);
    const [groups, setGroups] = useState([]);
    const [editProductData, setEditProductData] = useState(null);
    const [editProductGroupData, setEditProductGroupData] = useState(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const closeDeleteModal = () => setDeleteModalOpen(false);
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);




    const fetchGroups = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiRequest('POST', '/food-item/category/all', { restaurant_id });
            setGroups(response.data.data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch product groups. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const toggleListing = () => {
        if (!showGroups) {
            fetchGroups();
        }
        setShowGroups(!showGroups);
    };

    const navigate = useNavigate();
    const fetchDish = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/dish-item/all', { restaurant_id });
            setDish(response.data.data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch dish items. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Fetch organizations when the component mounts
    useEffect(() => {
        if (restaurant_id) {
            fetchDish();
        }
    }, [restaurant_id, vendor_id]);

    useEffect(() => {

    }, [editProductGroupData]);




    const columns = [
        {
            name: 'Sr. no',
            selector: (row, index) => index + 1, // Sequential numbering
            sortable: true,
        },
        {
            name: 'Dish',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Prod Time',
            selector: (row) => row?.product_timing === "full_time" ? "Full Time" : '',
            sortable: true,
        },
        {
            name: 'Prod Type',
            selector: (row) => row?.product_type === "simple" ? "Simple" : '',
            sortable: true,
        },
        {
            name: 'Selling Price',
            selector: (row) => row?.selling_price,
            sortable: true,
        },
        {
            name: 'Image',
            selector: (row) => (
                <div className="p-2">
                    {row?.image && (
                        <img
                            src={`https://duuitt.hashsoftware.com//${row.image}`}
                            alt="Dish"
                            crossOrigin="anonymous"
                            className="w-20 h-20 object-cover rounded-md"
                        />
                    )}
                </div>
            )
        },
        {
            name: 'Veg/Non-Veg',
            selector: (row) => row?.veg_nonveg === "veg" ? "Veg" : 'Non-veg',
            sortable: true,
        },
        {
            name: 'In Stock',
            cell: (row) => (
                <div className="flex justify-center">
                    <Switcher
                        initial={row.in_stock}
                        onClick={async (newInStock) => await handleInStockToggle(row._id, newInStock, row.restaurant_id)}
                    />
                </div>
            ),
            sortable: true,
        },

        {
            name: 'Status',
            cell: (row) => (
                <div className="flex justify-center">
                    <Switcher
                        initial={row.status}
                        onClick={async (status) => await handleStatusToggle(row._id, status, row.restaurant_id)}
                    />
                </div>
            ),
            sortable: true,
        },


        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-4">
                    <div
                        onClick={() => handleEdit(row)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="green" />
                    </div>
                    <div onClick={() => handleDeleteProductModal(row._id, row.restaurant_id)} className="cursor-pointer">
                        <Icon path={mdiTrashCan} size={1} color="red" />
                    </div>
                </div>
            ),
        },
    ];
    const groupColumns = [
        {
            name: 'Sr. no',
            selector: (row, index) => index + 1, // Sequential numbering
            sortable: true,
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Status',
            cell: (row) => (
                <div className="flex justify-center">
                    <Switcher
                        onClick={async (status) => await handleGroupStatusToggle(row._id, status, row.restaurant_id, row.name)}
                        initial={row.status}
                    />
                </div>
            ),
            sortable: true,
        },
        // {
        //     name: 'Products',
        //     cell: (row) => (
        //         <div className="flex gap-4">
        //             <div

        //                 className="cursor-pointer"
        //             >
        //                 <Icon path={mdiPencil} size={1} color="green" />
        //             </div>
        //             <div className="cursor-pointer">
        //                 <Icon path={mdiPlus} size={1} color="red" className='bg-green-500 p-1 font-semibold' />
        //             </div>
        //         </div>
        //     ),
        //     sortable: true,
        // },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-4">
                    <div
                        onClick={() => handleEditGroup(row)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="green" />
                    </div>

                </div>
            ),
        }

    ];

    const handleInStockToggle = async (food_item_id, newInStock, restaurant_id) => {
        try {
            const formData = new FormData();

            formData.append('restaurant_id', restaurant_id || '');
            formData.append('dish_item_id', food_item_id);
            formData.append('in_stock', newInStock);
            const response = await apiRequest('POST', '/food-item/update', formData);
            if (response.status === 200 || response.status === 201) {
                toast.success(response?.message || "Product in-stock status updated successfully");
                fetchDish(); // Refresh data after successful update
            } else {
                toast.error(response?.message || "Failed to update product in-stock status");
            }

            console.log(response); // Ensure response is received
        } catch (error) {
            console.error('Failed to update in_stock status:', error);
            toast.error("Something went wrong! Please try again.");
        }
    };


    const handleStatusToggle = async (food_item_id, status, restaurant_id) => {
        try {
            const formData = new FormData();

            formData.append('restaurant_id', restaurant_id || '');
            formData.append('dish_item_id', food_item_id);
            formData.append('status', status);
            const response = await apiRequest('POST', '/food-item/update', formData);
            if (response.status === 200 || response.status === 201) {
                toast.success(response?.message || "Product status updated successfully");
                fetchDish();
            } else {
                toast.error(response?.message || "Failed to update product in-stock status");
            }

            console.log(response); // Ensure response is received
        } catch (error) {
            console.error('Failed to update in_stock status:', error);
            toast.error("Something went wrong! Please try again.");
        }
    };
    const handleGroupStatusToggle = async (id, status, restaurant_id, name) => {

        let response; // Declare response

        try {
            const payload = {
                restaurant_id,
                status: status,
                category_id: id,
                name: name
            };

            response = await apiRequest("POST", `/food-item/category/update`, payload);

            console.log("Response:", response); // Debugging response

            if (response?.statusCode === 200 || response?.status === 201) {
                toast.success(response?.message || "Product group status updated successfully");
                fetchGroups();
            } else {
                toast.error(response?.message || "Failed to update product in-stock status");
            }
        } catch (error) {
            console.error("Error updating group status:", error);
            toast.error("Something went wrong! Please try again.");
        }
    };

    const handleAddProduct = () => {
        setIsAddProductModalOpen(true);

    };

    const handleAddMultipleProduct = () => {
        setIsAddMultipleProductModalOpen(true);
    };
    const handleAddProductGroup = () => {
        setIsAddProductGroupModalOpen(true);
    }
    const handleAddProductSubmit = () => {
        setIsAddProductModalOpen(false);
        fetchDish();
        setEditProductData(null)
    }
    const handleAddMultipleProductSubmit = () => {
        setIsAddMultipleProductModalOpen(false);
        fetchDish();
    }
    const handleAddProductGroupSubmit = () => {
        setIsAddProductGroupModalOpen(false);
        fetchGroups();
    }

    const handleEdit = (row) => {
        setEditProductData(row); // Store row data for editing
        setIsAddProductModalOpen(true); // Open modal
    };
    const handleEditGroup = (row) => {
        setEditProductGroupData(row); // This updates state asynchronously
        console.log(editProductGroupData, 'fdsafsdfasdfd'); // This logs the old state, not the new one
        setIsAddProductGroupModalOpen(true);
    };


    const handleDeleteProductModal = (id, restaurantId) => {
        setSelectedProductId(id);
        setSelectedRestaurantId(restaurantId);
        setDeleteModalOpen(true);
    };
    const handleDeleteProduct = async () => {
        if (!selectedProductId || !selectedRestaurantId) {
            toast.error("Invalid product data");
            return;
        }

        setActionLoading(true);
        try {
            const response = await apiRequest('POST', '/food-item/delete', {
                dish_item_id: selectedProductId,
                restaurant_id: selectedRestaurantId
            });

            if (response.status === 200 || response.status === 201) {
                toast.success(response?.message || "Product deleted successfully");
                fetchDish();
                setDeleteModalOpen(false);
            } else {
                toast.error(response?.message || "Failed to delete product");
            }
        } catch (error) {
            console.error("Error deleting product:", error);
            toast.error("Something went wrong! Please try again.");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold"></span>
                <div className="flex-initial px-2">
                    <button type="button" onClick={handleAddProduct} class="text-white-700 hover:text-white border border-gray-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-white-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-500 dark:focus:ring-blue-800">Add Product
                    </button>
                    <button
                        type="submit"
                        onClick={handleAddMultipleProduct}
                        className="text-white-700 hover:text-white border border-gray-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-white-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-500 dark:focus:ring-blue-800"
                    >
                        Add Mulitple Products
                    </button>
                    <button
                        type="submit"
                        onClick={handleAddProductGroup}
                        className="text-white-700 hover:text-white border border-gray-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-white-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-500 dark:focus:ring-blue-800"
                    >
                        Add Products Group
                    </button>
                    <button
                        type="submit"
                        onClick={toggleListing}
                        className="text-white-700 hover:text-white border border-gray-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-white-500 dark:text-blue-500 dark:hover:text-white dark:hover:bg-blue-500 dark:focus:ring-blue-800"
                    >
                        {showGroups ? 'Show Product Listing' : 'Products Group Listing'}
                    </button>
                </div>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                {showGroups ? (
                    <DataTable
                        columns={groupColumns} // Define columns for groups
                        data={groups}
                        pagination
                        paginationPerPage={25}
                        highlightOnHover
                        customStyles={{
                            rows: {
                                style: {
                                    borderBottom: '1px solid #e5e7eb',
                                    fontSize: 12,
                                },
                            },
                            headRow: {
                                style: {
                                    fontWeight: 500,
                                    fontSize: 14,
                                    color: '#fff',
                                    backgroundColor: 'green',
                                },
                            },
                        }}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={dish}
                        pagination
                        paginationPerPage={25}
                        highlightOnHover
                        noDataComponent={
                            <div className="py-4 text-gray-600 font-semibold">No products found</div>
                        }
                        paginationRowsPerPageOptions={[10, 25, 50]}
                        paginationComponentOptions={{
                            rowsPerPageText: 'Rows per page:',
                            rangeSeparatorText: 'of',
                        }}
                        customStyles={{
                            rows: {
                                style: {
                                    borderBottom: '1px solid #e5e7eb',
                                    fontSize: 12,
                                },
                            },
                            headRow: {
                                style: {
                                    fontWeight: 500,
                                    fontSize: 14,
                                    color: '#fff',
                                    backgroundColor: 'green',
                                },
                            },
                        }}
                    />
                )}
            </div>

            <AddProductModal
                isOpen={isAddProductModalOpen}
                
                handleAddProductSubmit={handleAddProductSubmit}
                restaurant_id={restaurant_id}
                vendor_id={vendor_id}
                editData={editProductData} 
                onClose={() => {
                    setIsAddProductModalOpen(false);
                    setEditProductData(null); // Reset on close
                }}// Pass edit data
                className="py-1"
            />


            <AddMultipleProduct
                isOpen={isAddMultipleProductModalOpen}
                onClose={() => setIsAddMultipleProductModalOpen(false)}
                handleAddMultipleProductSubmit={handleAddMultipleProductSubmit}
                restaurant_id={restaurant_id} // Pass restaurant ID
                vendor_id={vendor_id}
                className="py-1"
            />

            <AddProductGroup
                isOpen={isAddProductGroupModalOpen}
                onClose={() => {
                    setIsAddProductGroupModalOpen(false);
                    setEditProductGroupData(null); // Reset on close
                }}
                handleAddgroupSubmit={handleAddProductGroupSubmit}
                restaurant_id={restaurant_id}
                vendor_id={vendor_id}
                editGroupData={editProductGroupData}
                className="py-1"
            />

            <DeleteModal
                isOpen={deleteModalOpen}
                actionLoading={actionLoading}
                setActionLoading={setActionLoading}
                onRequestClose={closeDeleteModal}
                title="Delete Product"
                message="Are you sure you want to delete this product?"
                onDelete={handleDeleteProduct}
            />

        </div>
    );
};

export default Products;
