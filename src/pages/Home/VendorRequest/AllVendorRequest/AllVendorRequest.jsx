import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import Table from '@/components/Table/Table';
import apiRequest from '../../../../lib/utils/apiInstance';
import Loader from '@/components/Loader/Loader';

const AllVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [showPendingOnly, setShowPendingOnly] = useState(false);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    const actions = [
        {
            label: "edit",
            // onClick: (row) => {
            //     navigate(`/edit-vendor-request?editId=${row.id}&requestToUpdate=${encodeURIComponent(row.request_to_update)}`);
            // },
            onClick: (row) => {
                navigate(`/vendor-requests/edit?editId=${row.id}&requestToUpdate=${encodeURIComponent(row.request_to_update)}`);
            },
            className: "bg-blue-500 text-white px-4",
        },
        {
            label: "delete",
            onClick: (row) => deleteRequest(row?._id),
            className: "bg-red-500 text-white px-4 ml-2",
        },
    ];

    const deleteRequest = (id) => {
        Swal.fire({
            title: "Are you sure?",
            text: "We are going to delete this request",
            icon: "warning",
            showCancelButton: true,
            cancelButtonClass: 'red',
            confirmButtonColor: 'red',
            confirmButtonText: 'Delete',
        }).then((result) => {
            if (result.isConfirmed) {
                console.log(`Deleting request with ID: ${id}`);
            } else if (result.isDenied) {
                Swal.fire('Changes are not saved', '', 'info');
            }
        });
    };

    useEffect(() => {
        fetchRequests();
        if (showPendingOnly) {
            setVendorsData(vendorsData.filter((data) => data.status === 'Pending'));
        } else {
            setVendorsData(vendorsData);
        }
    }, [showPendingOnly]);
    const fetchRequests = async () => {
        setLoading(true);
        try {
            const response = await apiRequest("GET", "/admin/requests");
            const rawData = response?.data?.data || [];
            console.log(rawData);

            const formattedData = rawData.map((vendor, index) => ({
                id: vendor._id,
                srNo: index + 1,
                vendor_name: vendor.vendor.name || "N/A", // Use vendor's name
                restaurant_name: vendor.restaurant.name || "N/A", // Use restaurant's name
                request_to_update: vendor.type === 'profile_update' ? 'Profile Update' : vendor.type, // Map 'profile_update' to 'Profile Update'
                status: vendor.status === 'pending' ? 'Pending' : vendor.status === 'approved' ? 'Approved' : vendor.status === 'declined' ? 'Rejected' : vendor.status,
                statusClass: vendor.status === 'pending' ? 'bg-yellow-400' : // Yellow for pending
                    vendor.status === 'approved' ? 'bg-green-600' : // Green for approved
                        vendor.status === 'declined' ? 'bg-red-600' : // Red for declined
                            'bg-gray-300', // Default gray if status is something else
                date: vendor.createdAt ? new Date(vendor.createdAt).toLocaleDateString() : "N/A", // Format createdAt date or show 'N/A'
            }));


            setVendorsData(formattedData);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <Loader />
        )
    };
    return (
        <div className="container-fluid content-inner mt-n4 py-0">
            <div className="page-header">
                <div className="flex-auto">
                    <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                        Duuitt Request List
                    </h1>
                </div>
            </div>
            <div className="row">
                <div className="col-sm-12">
                    <div className="card">
                        <div className="card-body px-0 py-2">
                            <div className="table-responsive table-inner">
                                <Table
                                    data={vendorsData}
                                    actions={actions}
                                    showPendingOnly={showPendingOnly}
                                    headers={["Sr.No", "Vendor Name", "Restaurant Name", "Request To Update", "Status", "Date"]}
                                    rowKey="id"
                                    className="shadow-md rounded-lg bg-white"
                                />

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AllVendorRequest;
