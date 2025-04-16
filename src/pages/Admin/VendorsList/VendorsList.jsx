import React, { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { toast } from 'react-toastify';
import DeleteModal from '../../../components/DeleteModal/DeleteModal';
import apiRequest from '@/lib/utils/apiInstance';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import Icon from '@mdi/react';
import { BeatLoader } from 'react-spinners';
import Switcher from '@/components/Switcher/Switcher';

const VendorList = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    
    // Delete Vendor Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [currentVendorId, setCurrentVendorId] = useState(null);
    
    // Status Change Modal State
    const [statusModalOpen, setStatusModalOpen] = useState(false);
    const [statusVendorId, setStatusVendorId] = useState(null);
    const [newStatus, setNewStatus] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetchVendorListing();
    }, []);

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
            }));
            setVendorsData(formattedData);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddVendor = () => {
        navigate('/vendors/add-vendor');
    };

    // Handle delete confirmation modal
    const handleDeleteVendorModal = (id) => {
        setCurrentVendorId(id);
        setDeleteModalOpen(true);
    };

    const handleDeleteVendor = async () => {
        setActionLoading(true);
        try {
            const response = await apiRequest("POST", `/vendor/delete`, { vendor_id: currentVendorId });
            if (response?.data?.statusCode === 200) {
                toast.success(response?.data?.message);
                setVendorsData((prevData) => prevData.filter((vendor) => vendor.id !== currentVendorId));
                setDeleteModalOpen(false);
            }
        } catch (error) {
            console.error("Error deleting vendor:", error);
        } finally {
            setActionLoading(false);
        }
    };

    // Handle status change confirmation modal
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
                        vendor.id === statusVendorId ? { ...vendor, is_active: newStatus } : vendor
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

    const columns = [
        {
            name: "Sr. No",
            selector: (row) => row.sr_no,
            sortable: true,
            width: "80px",
        },
        {
            name: "Name",
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: "Email",
            selector: (row) => row.email,
        },
        {
            name: "Phone",
            selector: (row) => row.phone,
        },
        {
            name: "Restaurant Name",
            selector: (row) => row.restaurant_name,
        },
        {
            name: "Status",
            cell: (row) => (
                <Switcher
                    initial={row.is_active}
                    onClick={(newStatus) => handleStatusToggle(row.id, newStatus)}
                />
            ),
        },
        {
            name: "Actions",
            cell: (row) => (
                <div className="flex gap-3">
                    <div
                        onClick={() => navigate(`/vendors/add-vendor?edit=true&&editId=${row.id}`)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="green" />
                    </div>
                    <div
                        onClick={() => handleDeleteVendorModal(row.id)}
                        className="cursor-pointer"
                    >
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

    return (
        <>
            <div className="page">
                <div className="page-header mb-7 flex flex-wrap">
                    <div className="flex-auto">
                        <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                            Vendor List
                        </h1>
                    </div>
                    <div className="flex-initial">
                        <Button
                            onClick={handleAddVendor}
                            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                        >
                            Add Vendor
                        </Button>
                    </div>
                </div>
                <DataTable
                    columns={columns}
                    data={vendorsData}
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={<div className="py-4 text-gray-600">No vendors found</div>}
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
                message={`Are you sure you want to ${newStatus ? "activate" : "deactivate"} this vendor?`}
                onDelete={confirmStatusChange}
            />
        </>
    );
};

export default VendorList;
