import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../../../lib/utils/apiInstance';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import DataTable from 'react-data-table-component';
import Switcher from '@/components/Switcher/Switcher';
import formatDate from '../../../../helpers/formatDate';
import Button from '@/components/Button/Button';
import { toast } from 'react-toastify';
import CategoryModal from '../../../../components/Modal/Dish/CategoryModal';
import { BeatLoader } from 'react-spinners';

const Listing = () => {
    const [dishes, setDishes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState(null); // For editing existing category
    const navigate = useNavigate();

    // Function to fetch dish data
    const fetchDishes = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('GET', '/dish-category/all');
            setDishes(response.data.data || []);
        } catch (err) {
            console.error(err); // Log the error for better debugging
            setError('Failed to fetch dishes. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDishes();
    }, []);

    const handleAddCategory = () => {
        setCategoryToEdit(null); // Clear any previous category
        setIsModalOpen(true); // Open the modal for adding a new category
    };

    const handleEditCategory = (category) => {
        setCategoryToEdit(category); // Set category to be edited
        setIsModalOpen(true); // Open the modal for editing
    };

    const handleSaveCategory = async (categoryData) => {
        console.log(categoryData, ' this is the data of category submitn')
        try {
            if (categoryData.statusCode === 200) {
                toast.success(categoryData?.message || 'Category saved successfully');
                fetchDishes();
            } else {
                toast.error(categoryData?.message || 'Failed to save category');
            }
        } catch (error) {
            console.error('Error during API call:', error);
            toast.error('An error occurred while saving category. Please try again.');
        } finally {
            setIsModalOpen(false);
        }
    };

    const columns = [
        {
            name: 'Sno',
            selector: (row, index) => index + 1,
            sortable: true,
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Description',
            selector: (row) => row?.description,
            sortable: true,
        },
        {
            name: 'Dish Type',
            selector: (row) => row?.phone,
        },
        {
            name: 'Image',
            selector: (row) => <img
                src={row?.image ? `https://duuitt.hashsoft.io/${row?.image}` : ''}
                alt="Dish"
                crossOrigin='annonymous'
                className="w-20 h-20 object-cover rounded-md" // Add styles as per your needs
            />
        },
        {
            name: 'Created At',
            selector: (row) => formatDate(row?.createdAt),
        },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-4">
                    <div onClick={() => handleEditCategory(row)} className="cursor-pointer">
                        <Icon path={mdiPencil} size={1} color="green" />
                    </div>
                    <div onClick={() => handleDelete(row._id)} className="cursor-pointer">
                        <Icon path={mdiTrashCan} size={1} color="red" />
                    </div>
                </div>
            ),
        },
    ];
    const handleDelete = async (dish_category_id) => {
        try {
            const response = await apiRequest('POST', '/dish-category/delete', { dish_category_id });

            if (response.data?.statusCode === 200) {
                toast.success('Category deleted successfully');
                fetchDishes();
            } else {
                toast.error('Failed to delete category');
            }

        }
        catch (error) {
            console.error('Error during API call:', error);
            toast.error('An error occurred while deleting category. Please try again.');
        }
    }

    if (loading) {
        return (
            <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
                <BeatLoader color="#4CAF50" size={15} />
            </div>
        );
    }
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Dish Category List</h1>
                <div className="flex-initial">
                    <Button
                        onClick={handleAddCategory}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                        Add Dish Category
                    </Button>
                </div>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={dishes}
                    progressPending={loading}
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600">No dishes found</div>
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
                                fontSize: 14,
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

            {/* Category Modal for adding/editing */}
            <CategoryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveCategory}
                category={categoryToEdit}
                className="py-1"
            />
        </div>
    );
};

export default Listing;
