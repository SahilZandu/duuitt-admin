import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../../lib/utils/apiInstance'; // Ensure you have this imported
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import { toast } from 'react-toastify';
import Switcher from '@/components/Switcher/Switcher';
import Button from '@/components/Button/Button';
import AddEditOffer from '../../../components/Modal/Offers/AddEditOffer';
import OrderDateFormat from '../../../helpers/OrderDateFormat';
const Coupons = () => {
    const [offers, setOfferlisting] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [categoryToEdit, setCategoryToEdit] = useState(null);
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



    const columns = [
        {
            name: 'ID',
            selector: (row, index) => index + 1, // Sequential numbering
            sortable: true,
            width: '15%',
        },
        {
            name: 'Name',
            selector: (row) => row.title,
            sortable: true,
            width: '30%',
        },
        {
            name: 'Coupons Code',
            selector: (row) => row?.referral_code,
            sortable: true,
            width: '20%',

        },
        {
            name: 'Discount',
            selector: (row) =>
                row?.discount_price
                    ? `${row.discount_price} ${row.discount_type === "price" ? "₹" : "%"}`
                    : "N/A",
            width: '15%'
        },
        {
            name: 'Expire Dadte',
            selector: (row) => OrderDateFormat(row.expiresAt),
            width: '15%',
        },


        {
            name: 'Status',
            selector: (row) =>
                row?.status !== undefined
                    ? row.status === true || row.status === "true" ? "Active" : "Inactive"
                    : "N/A",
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
    const handleAddCoupon = () => {
        setIsModalOpen(true)

    }

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Coupons List
                </h1>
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
                        <div className="py-4 text-gray-600">No organizations found</div>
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
                                fontSize: 18,
                                color: '#fff',
                                backgroundColor: 'green',
                                width: '100%',
                            },
                        },
                    }}
                />
                <AddEditOffer
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    category={categoryToEdit}
                    className="py-1"
                />
            </div>
        </div>
    );
};

export default Coupons;
