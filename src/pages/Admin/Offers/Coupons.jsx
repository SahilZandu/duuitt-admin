import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../../lib/utils/apiInstance';
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import { toast } from 'react-toastify';
import Button from '@/components/Button/Button';
import AddEditOffer from '../../../components/Modal/Offers/AddEditOffer';
import OrderDateFormat from '../../../helpers/OrderDateFormat';
import DeleteModal from '../../../components/DeleteModal/DeleteModal';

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

    const navigate = useNavigate();

    const fetchCoupons = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/offers/all');
            console.log("Coupons Data:", response.data);
            setOfferlisting(response?.data?.data || []);
        } catch (err) {
            console.error("Error fetching coupons:", err);
            setError('Failed to fetch coupons. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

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
            console.log('Deleting coupon with id:', couponToDelete._id);
            const response = await apiRequest('DELETE', `/offers/${couponToDelete._id}`);

            if (response?.data?.status === 'success' || response?.data?.statusCode === 200) {
                toast.success('Coupon deleted successfully');
                fetchCoupons(); // Refresh the list
                setDeleteModalOpen(false);
                setCouponToDelete(null);
            } else {
                toast.error(response?.data?.message || 'Failed to delete coupon');
            }
        } catch (err) {
            console.error('Error deleting coupon:', err);
            toast.error('Failed to delete coupon');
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
            name: 'Sr No',
            selector: (row, index) => index + 1,
            sortable: true,
            width: '60px',
        },
        {
            name: 'Title',
            selector: (row) => row.title || 'N/A',
            sortable: true,
        },
        {
            name: 'Code',
            selector: (row) => row.referral_code || 'N/A',
            sortable: true,
        },
        {
            name: 'Discount Type',
            selector: (row) => row.discount_type || 'N/A',
            sortable: true,
        },
        {
            name: 'Discount',
            selector: (row) =>
                row.discount_price
                    ? `${row.discount_price}`
                    : 'N/A',
            sortable: true,
        },
        {
            name: 'Min Order Value',
            selector: (row) => row.usage_conditions?.min_order_value || 'N/A',
        },
        {
            name: 'First Order of Day',
            selector: (row) => row.usage_conditions?.first_order_of_day ? 'Yes' : 'No',
        },
        {
            name: 'New Users Only',
            selector: (row) => row.usage_conditions?.new_users_only ? 'Yes' : 'No',
            width: '140px',
        },
        
        {
            name: 'Expiry Date',
            selector: (row) =>
                row.usage_conditions?.time_window_end
                    ? OrderDateFormat(row.usage_conditions.time_window_end)
                    : 'N/A',
            width: '170px',
        },
        {
            name: 'Created',
            selector: (row) => OrderDateFormat(row.createdAt),
            sortable: true,
            width: '160px',
        },
        {
            name: 'Status',
            cell: (row) => (
                <span
                    className={`px-2 py-1 rounded text-white text-xs ${row.status === true || row.status === 'true' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                >
                    {row.status === true || row.status === 'true' ? 'Active' : 'Inactive'}
                </span>
            ),
            sortable: true,
            width: '100px',
        },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-2">
                    <div
                        onClick={() => handleEditCoupon(row)}
                        className="cursor-pointer p-1"
                        title="Edit Coupon"
                    >
                        <Icon path={mdiPencil} size={0.8} color="green" />
                    </div>
                    <div
                        onClick={() => handleDeleteClick(row)}
                        className="cursor-pointer p-1"
                        title="Delete Coupon"
                    >
                        <Icon path={mdiTrashCan} size={0.8} color="red" />
                    </div>
                </div>
            ),
            width: '150px',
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
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Coupon Details</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 text-2xl"
                        >
                            ×
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <strong>Title:</strong> {coupon.title || 'N/A'}
                        </div>
                        <div>
                            <strong>Coupon Code:</strong> {coupon.referral_code || 'N/A'}
                        </div>
                        <div>
                            <strong>Discount:</strong> {
                                coupon.discount_price
                                    ? `${coupon.discount_price}${coupon.discount_type === 'price' ? ' ₹' : ' %'}`
                                    : 'N/A'
                            }
                        </div>
                        <div>
                            <strong>Expires At:</strong> {OrderDateFormat(coupon.expiresAt)}
                        </div>
                        <div>
                            <strong>Min Order Value:</strong> {coupon.usage_conditions?.min_order_value || 'N/A'}
                        </div>
                        <div>
                            <strong>New Users Only:</strong> {coupon.usage_conditions?.new_users_only ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>One-time per User:</strong> {coupon.usage_conditions?.one_time_per_user ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>First Order of Day:</strong> {coupon.usage_conditions?.first_order_of_day ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>Delivery Only:</strong> {coupon.usage_conditions?.delivery_only ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>Pickup Only:</strong> {coupon.usage_conditions?.pickup_only ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>Specific Category:</strong> {coupon.usage_conditions?.specific_category || 'N/A'}
                        </div>
                        <div>
                            <strong>Time Window Start:</strong> {coupon.usage_conditions?.time_window_start || 'N/A'}
                        </div>
                        <div>
                            <strong>Time Window End:</strong> {coupon.usage_conditions?.time_window_end || 'N/A'}
                        </div>
                        <div>
                            <strong>Vendor Specific:</strong> {coupon.is_vendor_specific ? 'Yes' : 'No'}
                        </div>
                        <div>
                            <strong>Restaurant ID:</strong> {coupon.restaurant_id || 'N/A'}
                        </div>
                        <div>
                            <strong>Vendor ID:</strong> {coupon.vendor_id || 'N/A'}
                        </div>
                        <div>
                            <strong>Status:</strong>
                            <span className={`ml-2 px-2 py-1 rounded text-white text-xs ${coupon.status === true || coupon.status === 'true' ? 'bg-green-500' : 'bg-red-500'
                                }`}>
                                {coupon.status === true || coupon.status === 'true' ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <Button
                            onClick={() => {
                                onClose();
                                handleEditCoupon(coupon);
                            }}
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                            Edit Coupon
                        </Button>
                        <Button
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </div>
        );
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Coupons List</h1>
                <div className="flex-initial">
                    <Button
                        onClick={handleAddCoupon}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                        Add Coupon
                    </Button>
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
                    noDataComponent={
                        <div className="py-4 text-gray-600">No coupons found</div>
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
                                fontSize: 16,
                                color: '#fff',
                                backgroundColor: 'green',
                                width: '100%',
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
                    message={`Are you sure you want to delete the coupon "${couponToDelete?.title || 'this coupon'}"? This action cannot be undone.`}
                    onDelete={handleDeleteCoupon}
                />
            </div>
        </div>
    );
};

export default Coupons;