import React, { useEffect, useState, useMemo } from 'react';
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { toast } from 'react-toastify';
import DeleteModal from '../../../components/DeleteModal/DeleteModal';
import apiRequest from '@/lib/utils/apiInstance';
import { mdiPencil, mdiTrashCan, mdiMagnify, mdiBlockHelper } from '@mdi/js';
import Icon from '@mdi/react';
import { BeatLoader } from 'react-spinners';
import Switcher from '@/components/Switcher/Switcher';
import BlockSuspendModal from '../../../components/Modal/BlockSuspendModal';

const VendorList = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [existingData, setExistingData] = useState([]);

    // Delete Vendor Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [currentVendorId, setCurrentVendorId] = useState(null);

    // Status Change Modal State

    const [blockVendorModalOpen, setBlockVendorModalOpen] = useState(false);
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
                is_blocked: vendor.is_blocked,
                blocked_reason: vendor.blocked_reason || "-",
                is_suspended: vendor.is_suspended,
                suspended_reason: vendor.suspended_reason || "-",

            }));
            setVendorsData(formattedData);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Filter vendors based on search text
    const filteredVendors = useMemo(() => {
        if (!searchText) return vendorsData;

        return vendorsData.filter((vendor) => {
            const searchLower = searchText.toLowerCase();
            return (
                vendor.name.toLowerCase().includes(searchLower) ||
                vendor.email.toLowerCase().includes(searchLower) ||
                vendor.phone?.toString().toLowerCase().includes(searchLower) ||
                vendor.restaurant_name.toLowerCase().includes(searchLower)
            );
        });
    }, [vendorsData, searchText]);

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

    const handleClearSearch = () => {
        setSearchText('');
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
            name: "Account Status",
            cell: (row) => {
                if (row.is_blocked) {

                    return <span className="text-red-500 font-semibold">Blocked</span>;
                } else if (row.is_suspended) {
                    return <span className="text-yellow-500 font-semibold">Suspended</span>;
                } else {
                    return <span className="text-green-500 font-semibold">Active</span>;
                }
            }
        },
        {
            name: "Reason",
            cell: (row) => {
                let reason = "-";
                if (row.is_blocked) reason = row?.blocked_reason || "No reason provided";
                else if (row.is_suspended) reason = row?.suspended_reason || "No reason provided";

                return reason.length > 15 ? (
                    <span title={reason}>{reason.slice(0, 15)}...</span>
                ) : (
                    <span>{reason}</span>
                );
            }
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
            cell: (row) => {
                const handleBlockClick = () => {
                    // if (!row?.is_kyc_completed) {
                    //     toast.error("User profile is not completed or activated.");
                    //     return;
                    // }
                    handleBlockVendor(row); // only runs if profile is completed
                };

                return (
                    <div className="flex gap-3">
                        <div
                            onClick={() =>
                                navigate(`/vendors/add-vendor?edit=true&&editId=${row.id}`)
                            }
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
                        <div onClick={handleBlockClick} className="cursor-pointer">
                            <Icon
                                path={mdiBlockHelper}
                                size={1}
                                color="#f59e0b"
                                title="Block Vendor"
                            />
                        </div>
                    </div>
                );
            },
        }

    ];

    if (loading) {
        return (
            <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
                <BeatLoader color="#4CAF50" size={15} />
            </div>
        );
    }
    const handleBlockVendor = (row) => {
        setCurrentVendorId(row.id);
        setExistingData(row)
        setBlockVendorModalOpen(true);
    };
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

                {/* Search Filter */}
                <div className="mb-4 flex flex-wrap gap-4 items-center">
                    <div className="relative flex-1 min-w-[300px]">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Icon path={mdiMagnify} size={0.8} color="#6b7280" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="w-2/5 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                        />
                    </div>
                    {searchText && (
                        <Button
                            onClick={handleClearSearch}
                            className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
                        >
                            Clear
                        </Button>
                    )}
                    <div className="text-sm text-gray-600">
                        Showing {filteredVendors.length} of {vendorsData.length} vendors
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={filteredVendors}
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600">
                            {searchText ? `No vendors found matching "${searchText}"` : "No vendors found"}
                        </div>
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
            {blockVendorModalOpen && (
                <BlockSuspendModal
                    isOpen={blockVendorModalOpen}
                    onClose={() => {
                        setBlockVendorModalOpen(false);
                        fetchVendorListing();
                    }}
                    entityId={currentVendorId}
                    entityType="vendor"
                    existingData={existingData}
                />
            )}


        </>
    );
};

export default VendorList;