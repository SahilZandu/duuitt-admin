import React, { useEffect, useState } from 'react'
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import Table from '@/components/Table/Table';
import apiRequest from '@/lib/utils/apiInstance';
import Loader from '@/components/Loader/Loader';

const VendorList = () => {
    const [vendorsData, setVendorsData] = useState('');
    const [loading, setLoading] = useState(true);
    console.log("🚀 ~ VendorList ~ vendorsData:", vendorsData)

    const navigate = useNavigate();

    const handleAddVendor = () => {
        navigate('/vendors/add-vendor');
    }
    const fetchVendorListing = async () => {
        setLoading(true);
        try {
            const response = await apiRequest("GET", "/");
            setVendorsData(response?.data?.data);
            console.log("🚀 ~ handleSubmit ~ response:", response);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendorListing();
    }, []);

    if (loading) {
        return (
            <Loader />
        )
    };

    const actions = [
        {
            label: "edit",
            onClick: (row) => {
                navigate(`/vendors/add-vendor?edit=true&&editId=${row.id}`);
            },
            className: "bg-blue-500 text-white px-4",
        },
        {
            label: "delete",
            onClick: (row) => alert(`Delete ${row.name}`),
            className: "bg-red-500 text-white px-4 ml-2",
        },
    ];
    return (
        <div className="page">
            <div className="page-header mb-11 flex flex-wrap">
                <div className="flex-auto">
                    <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                        Duuitt Vendor List
                    </h1>
                </div>
                <div className="flex-initial">
                    <Button
                        onClick={handleAddVendor}
                        className="button button-md button-dark"
                    >
                        Add Vendor
                    </Button>
                </div>
            </div>
            <Table
                data={vendorsData}
                actions={actions}
                headers={["Sr.No", "Name", "Email", "Phone", "Restaurant Name", "Status"]}
                rowKey="id"
            />
        </div>
    );
};

export default VendorList;
