import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../../lib/utils/apiInstance';
import DataTable from 'react-data-table-component';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import { toast } from 'react-toastify';
import Switcher from '@/components/Switcher/Switcher';
import { BeatLoader } from 'react-spinners';
import DeleteModal from '../../../components/DeleteModal/DeleteModal';

const OrganizationListing = () => {
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    // Confirmation modal states
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
    const [selectedVendorId, setSelectedVendorId] = useState(null);
    const [newStatus, setNewStatus] = useState(null);
    const [tempStatus, setTempStatus] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    // Function to fetch organizations data
    const fetchOrganizations = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/restaurant/all');
            setOrganizations(response.data.data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch organizations. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrganizations();
    }, []);

    const handleStatusToggle = (restaurant_id, status, vendor_id) => {
        // Open confirmation modal before updating the status
        setSelectedRestaurantId(restaurant_id);
        setSelectedVendorId(vendor_id);
        setNewStatus(status);
        setStatusModalOpen(true);
    };

    const confirmStatusChange = async () => {
        setActionLoading(true);

        try {
            const payload = {
                restaurant_id: selectedRestaurantId,
                is_online: newStatus,
                vendor_id: selectedVendorId,
                reason_to_offline: 'Admin wants to update the status',
            };

            const response = await apiRequest('POST', '/restaurant/update-online-status', payload);

            if (response.data?.statusCode === 200) {
                toast.success(response.data?.message || 'Status updated successfully');

                // Update the state
                setOrganizations((prev) =>
                    prev.map((org) =>
                        org._id === selectedRestaurantId ? { ...org, is_online: newStatus } : org
                    )
                );
            } else {
                toast.error(response.data?.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('An error occurred while updating status. Please try again.');
        } finally {
            setStatusModalOpen(false);
            setActionLoading(false);
        }
    };

    const handleDelete = (id) => {
        setOrganizations((prev) => prev.filter((org) => org._id !== id));
    };

    const handleRemarkChange = (id, newRemark) => {
        setOrganizations((prev) =>
            prev.map((org) => (org._id === id ? { ...org, remark: newRemark } : org))
        );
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
            name: 'Contact',
            selector: (row) => row?.phone,
        },
        {
            name: 'Vendor Name',
            selector: (row) => row?.vendor?.name,
        },
        {
            name: 'Enter Remark',
            cell: (row) => (
                <input
                    value={row.remark ?? ''}
                    onChange={(e) => handleRemarkChange(row._id, e.target.value)}
                    className="w-full p-2 border rounded"
                    placeholder="Enter remark"
                />
            ),
        },
        {
            name: 'Restaurant Status',
            cell: (row) => (
                <div className="flex justify-center">
                    <Switcher
                        initial={row.is_online}
                        onClick={(newStatus) => handleStatusToggle(row._id, newStatus, row?.vendor_id)}
                    />
                </div>
            ),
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
                <h1 className="text-2xl font-semibold">Organization Listing</h1>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={organizations}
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
                            },
                        },
                    }}
                />
            </div>

            {/* Confirmation Modal */}
            <DeleteModal
                isOpen={statusModalOpen}
                actionLoading={actionLoading}
                setActionLoading={setActionLoading}
                onRequestClose={() => setStatusModalOpen(false)}
                title="Change Restaurent Status"
                buttonText={`Update`}
                message={`Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} this restaurent?`}
                onDelete={confirmStatusChange}
            />
        </div>
    );
};

export default OrganizationListing;
