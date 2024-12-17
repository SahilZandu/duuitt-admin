import React, { useEffect, useState } from 'react'
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import Table from '@/components/Table/Table';
import apiRequest from '@/lib/utils/apiInstance';

const PendingVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState('');
    console.log("🚀 ~ VendorList ~ vendorsData:", vendorsData)

    const navigate = useNavigate();

    const handleAddVendor = () => {
        navigate('/vendors/add-vendor');
    }
    const fetchVendorListing = async () => {
        try {
            const response = await apiRequest("GET", "/");
            setVendorsData(response?.data?.data);
            console.log("🚀 ~ handleSubmit ~ response:", response);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchVendorListing();
    }, []);

    const actions = [
        {
            label: "edit",
            onClick: (row) => {
                navigate(`/vendors/add-vendor?edit=true&&editId=${row.id}`);
            },
            className: "bg-blue-500 text-white px-4",
        },
    ];
    return (
        <div className="page">
            <div className="page-header mb-11 flex flex-wrap">
                <div className="flex-auto">
                    <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                        Vendor's Pendng Requests
                    </h1>
                </div>
            </div>
            <Table
                data={vendorsData}
                actions={actions}
                headers={["Sr.No", "Name", "Email", "Phone", "Restaurant Name"]}
                rowKey="id"
                className="shadow-md rounded-lg"
            />
        </div>
    );
};

export default PendingVendorRequest;
