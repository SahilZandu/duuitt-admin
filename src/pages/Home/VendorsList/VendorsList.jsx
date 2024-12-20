import React, { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import Table from '@/components/Table/Table';
import apiRequest from '@/lib/utils/apiInstance';
import Loader from '@/components/Loader/Loader';
import Switcher from '@/components/Switcher/Switcher';
import { toast } from 'react-toastify';
import DeleteModal from '../../../components/DeleteModal/DeleteModal';

const VendorList = () => {
    const [vendorsData, setVendorsData] = useState('');
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentVendorId, setCurrentVendorId] = useState(null);
    console.log("🚀 ~ VendorList ~ currentVendorId:", currentVendorId);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const closeDeleteModal = () => setDeleteModalOpen(false); // Fix here

    const navigate = useNavigate();

    const handleAddVendor = () => {
        navigate('/vendors/add-vendor');
    }

    const fetchVendorListing = async () => {
        setLoading(true);
        try {
            const response = await apiRequest("GET", "/all");
            const rawData = response?.data?.data || [];
            const formattedData = rawData.map((vendor) => ({
                ...vendor,
                status: vendor?.is_active,  // Make it a boolean value for easier toggling
                restaurant_name: vendor?.restaurant?.[0]?.name || "-",
            }));
            setVendorsData(formattedData);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendorListing();
    }, []);

    const handleDeletevendor = async () => {
        console.log("🚀 ~ handleDeletevendor ~ currentVendorId:", currentVendorId);
        setActionLoading(true);
        try {
            const response = await apiRequest("POST", `/delete`, { vendor_id: currentVendorId });
            console.log("🚀 ~ handleDeletevendor ~ response:", response);
            if (response?.data?.statusCode === 200) {
                toast.success(response?.data?.message);
                const updatedVendors = vendorsData?.filter((vendor) => vendor?._id !== currentVendorId);
                setVendorsData(updatedVendors);
                closeDeleteModal();
            }
        } catch (error) {
            console.log("🚀 ~ handleDeletevendor ~ error:", error)
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteVendorModal = (id) => {
        setDeleteModalOpen(true);
        setCurrentVendorId(id);
    }

    const actions = [
        {
            label: "edit",
            onClick: (row) => {
                navigate(`/vendors/add-vendor?edit=true&&editId=${row?._id}`);
            },
            className: "bg-blue-500 text-white px-4",
        },
        {
            label: "delete",
            onClick: (row) => handleDeleteVendorModal(row?._id),
            className: "bg-red-500 text-white px-4 ml-2",
        },
    ];

    const handleStatusToggle = async (vendorID, newStatus) => {
        const data = {
            vendor_id: vendorID,
            status: newStatus ? true : false,
        };

        try {
            const response = await apiRequest("POST", "/update-status", data);
            console.log("🚀 ~ handleStatusToggle ~ response:", response);
            if (response?.data?.statusCode === 200) {
                toast.success(response?.data?.message)
            }
        } catch (error) {
            console.log("🚀 ~ handleStatusToggle ~ error:", error);
        }
    };

    const statusColumn = (vendor) => {
        return (
            <Switcher
                initial={vendor?.is_active}
                onClick={(newStatus) => handleStatusToggle(vendor?._id, newStatus)}
            />
        );
    };

    // Modify the table headers to match the data
    const tableHeaders = ["Sr.No", "Name", "Email", "Phone", "Restaurant Name", "Status"];

    const tableData = vendorsData && vendorsData?.map((vendor, index) => ({
        ...vendor,
        status: statusColumn(vendor),
        sr_no: index + 1,
    }));

    if (loading) {
        return (
            <Loader />
        )
    };

    return (
        <>
            <div className="page">
                <div className="page-header mb-7 flex flex-wrap">
                    <div className="flex-auto">
                        <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                            Duuitt Vendor List
                        </h1>
                    </div>
                    <div className="flex-initial">
                        <Button
                            onClick={handleAddVendor}
                            className="px-4 py-2 bg-sky-500 text-white rounded-lg"
                        >
                            Add Vendor
                        </Button>
                    </div>
                </div>
                <Table
                    data={tableData}
                    actions={actions}
                    headers={tableHeaders}
                    rowKey="id"
                />

            </div>
            <DeleteModal
                isOpen={deleteModalOpen}
                actionLoading={actionLoading}
                setActionLoading={setActionLoading}
                onRequestClose={closeDeleteModal}
                title="Delete Vendor"
                message="Are you sure you want to delete this vendor?"
                onDelete={handleDeletevendor}
            />
        </>

    );
};

export default VendorList;
