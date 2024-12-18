import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '@/components/Table/Table';

const AllVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState('');
    console.log("🚀 ~ VendorList ~ vendorsData:", vendorsData);

    const navigate = useNavigate();

    const actions = [
        {
            label: "edit",
            // In your `AllVendorRequest` component
            onClick: (row) => {
                navigate(`/edit-vendor-request?&&editId=${row.id}&&requestToUpdate=${row.request_to_update}`);
            },

            className: "bg-blue-500 text-white px-4",
        },
    ];

    const allVendorsRequestData = [
        { sr_no: 1, id: "101", vendor: "Vendor A", organisation: "Org X", request_to_update: "Gst", status: "Pending", date: "2024-12-01" },
        { sr_no: 2, id: "102", vendor: "Vendor B", organisation: "Org Y", request_to_update: "Pan", status: "Approved", date: "2024-12-02" },
        { sr_no: 3, id: "103", vendor: "Vendor C", organisation: "Org Z", request_to_update: "Fssai", status: "Pending", date: "2024-12-03" },
        { sr_no: 4, id: "104", vendor: "Vendor D", organisation: "Org W", request_to_update: "Profile", status: "Approved", date: "2024-12-04" },
        { sr_no: 5, id: "105", vendor: "Vendor E", organisation: "Org V", request_to_update: "Bank", status: "Pending", date: "2024-12-05" },
        { sr_no: 6, id: "106", vendor: "Vendor F", organisation: "Org U", request_to_update: "Gst", status: "Pending", date: "2024-12-06" },
        { sr_no: 7, id: "107", vendor: "Vendor G", organisation: "Org T", request_to_update: "Pan", status: "Approved", date: "2024-12-07" },
        { sr_no: 8, id: "108", vendor: "Vendor H", organisation: "Org S", request_to_update: "Fssai", status: "Pending", date: "2024-12-08" },
        { sr_no: 9, id: "109", vendor: "Vendor I", organisation: "Org R", request_to_update: "Profile", status: "Approved", date: "2024-12-09" },
        { sr_no: 10, id: "110", vendor: "Vendor J", organisation: "Org Q", request_to_update: "Bank", status: "Pending", date: "2024-12-10" },
        { sr_no: 11, id: "111", vendor: "Vendor K", organisation: "Org P", request_to_update: "Gst", status: "Approved", date: "2024-12-11" },
        { sr_no: 12, id: "112", vendor: "Vendor L", organisation: "Org O", request_to_update: "Pan", status: "Pending", date: "2024-12-12" },
        { sr_no: 13, id: "113", vendor: "Vendor M", organisation: "Org N", request_to_update: "Fssai", status: "Approved", date: "2024-12-13" },
        { sr_no: 14, id: "114", vendor: "Vendor N", organisation: "Org M", request_to_update: "Profile", status: "Pending", date: "2024-12-14" },
        { sr_no: 15, id: "115", vendor: "Vendor O", organisation: "Org L", request_to_update: "Bank", status: "Approved", date: "2024-12-15" },
        { sr_no: 16, id: "116", vendor: "Vendor P", organisation: "Org K", request_to_update: "Gst", status: "Pending", date: "2024-12-16" },
        { sr_no: 17, id: "117", vendor: "Vendor Q", organisation: "Org J", request_to_update: "Pan", status: "Approved", date: "2024-12-17" },
        { sr_no: 18, id: "118", vendor: "Vendor R", organisation: "Org I", request_to_update: "Fssai", status: "Pending", date: "2024-12-18" },
        { sr_no: 19, id: "119", vendor: "Vendor S", organisation: "Org H", request_to_update: "Profile", status: "Approved", date: "2024-12-19" },
        { sr_no: 20, id: "120", vendor: "Vendor T", organisation: "Org G", request_to_update: "Bank", status: "Pending", date: "2024-12-20" }
    ];

    return (
        <div className="page">
            <div className="page-header mb-11 flex flex-wrap">
                <div className="flex-auto">
                    <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                        Vendor's All Requests
                    </h1>
                </div>
            </div>
            <Table
                data={allVendorsRequestData}
                actions={actions}
                headers={["Sr.No", "ID", "Vendor", "Organisation", "Request To Update", "Status", "Date"]}
                rowKey="id"
                className="shadow-md rounded-lg"
            />
        </div>
    );
};

export default AllVendorRequest;
