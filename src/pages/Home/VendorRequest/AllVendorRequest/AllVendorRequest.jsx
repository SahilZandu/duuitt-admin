import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import Table from '@/components/Table/Table';

const AllVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [showPendingOnly, setShowPendingOnly] = useState(false);  
    const navigate = useNavigate();

    const actions = [
        {
            label: "edit",
            onClick: (row) => {
                navigate(`/edit-vendor-request?&&editId=${row.id}&&requestToUpdate=${row.request_to_update}`);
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

    // Example of static data, you can replace this with data fetching logic
    useEffect(() => {
        const allVendorsRequestData = [
            { sr_no: 1, id: "101", vendor: "Vendor A", organisation: "Org X", request_to_update: "Gst", status: "Pending", date: "2024-12-01" },
            { sr_no: 2, id: "102", vendor: "Vendor B", organisation: "Org Y", request_to_update: "Pan", status: "Approved", date: "2024-12-02" },
            { sr_no: 3, id: "103", vendor: "Vendor C", organisation: "Org Z", request_to_update: "Fssai", status: "Pending", date: "2024-12-03" },
        ];

        if (showPendingOnly) {
            setVendorsData(allVendorsRequestData.filter((data) => data.status === 'Pending'));
        } else {
            setVendorsData(allVendorsRequestData);
        }
    }, [showPendingOnly]);  // Triggered when filter state changes

    return (
        <div className="container-fluid content-inner mt-n4 py-0">
            <div className="page-header">
                <div className="row align-items-center">
                    <div className="col">
                        <div className="header-title">
                            <h4 className="card-title m-0">Vendor's All Requests</h4>
                        </div>
                    </div>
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
                                    headers={["Sr.No", "ID", "Vendor", "Organisation", "Request To Update", "Status", "Date"]}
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
