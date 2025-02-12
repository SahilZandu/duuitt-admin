import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import { toast } from 'react-toastify';
import apiRequest from '../../lib/utils/apiInstance';
import Switcher from '@/components/Switcher/Switcher';

const Products = ({ formData, restaurant_id }) => {
    const [dish, setDish] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    console.log(formData, 'formData')
    const fetchDish = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/dish-item/all', { restaurant_id });
            setDish(response.data.data || []);
            console.log(response.data, 'this is the dishdata');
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
    }, [restaurant_id]);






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
                        onClick={async (newInStock) => await handleInStockToggle(row._id, newInStock)}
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
                        onClick={async (newInStock) => await handleStatusToggle(row._id, newInStock)}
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
                        onClick={() => navigate(`/organization/add-edit-org/${row._id}`)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="green" />
                    </div>
                    <div onClick={() => handleDelete(row._id)} className="cursor-pointer">
                        <Icon path={mdiTrashCan} size={1} color="red" />
                    </div>
                </div>
            ),
        },
    ];

    const handleInStockToggle = async (id, newInStock) => {
        try {
            // const response = await apiRequest('POST', '/update-in-stock', { id, in_stock: newInStock });
            console.log(response); // Ensure response is received
        } catch (error) {
            console.error('Failed to update in_stock status:', error);
        }
    };
    const handleStatusToggle = async (id, newInStock) => {
        try {
            // const response = await apiRequest('POST', '/update-in-stock', { id, status: newInStock });
            console.log(response); // Ensure response is received
        } catch (error) {
            console.error('Failed to update in_stock status:', error);
        }
    };
    const handleAddProduct = () => {
        const id = formData?.id || "default-id"; // Replace with actual ID logic
        navigate(`/products/add-product/${id}`);
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold"></span>
                <div className="flex-initial px-2">
                    <button
                        type="button"
                        onClick={handleAddProduct}
                        className="px-6 py-2 bg-green-600 text-white font-semibold rounded-full shadow-sm hover:bg-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        Add Product
                    </button>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        Add Mulitple Products
                    </button>
                </div>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={dish}
                    progressPending={loading}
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
            </div>
        </div>
    );
};

export default Products;
