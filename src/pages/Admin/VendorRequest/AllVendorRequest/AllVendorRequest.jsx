import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import DataTable from 'react-data-table-component';
import apiRequest from '../../../../lib/utils/apiInstance';
import Loader from '@/components/Loader/Loader';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan } from '@mdi/js';
import { BeatLoader } from 'react-spinners';

const AllVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [showPendingOnly, setShowPendingOnly] = useState(false);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, [showPendingOnly]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const response = await apiRequest("GET", "/admin/requests/all");
            let fetchedData = response?.data?.data || [];

            // Add srNo and filter pending requests if needed
            fetchedData = fetchedData.map((item, index) => ({
                ...item,
                srNo: index + 1,
                statusClass: item.status === "pending" ? "bg-yellow-500 text-white" : "bg-green-500 text-white",
            }));

            if (showPendingOnly) {
                fetchedData = fetchedData.filter(item => item.status === "pending");
            }

            setVendorsData(fetchedData);
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            name: "Sr. No",
            selector: row => row.srNo,
            sortable: true,
            width: "120px",
        },
        {
            name: "Vendor Name",
            selector: row => row.vendor?.name ?? 'N/A',
            sortable: true,
        },
        {
            name: "Restaurant Name",
            selector: row => row.restaurant?.name ?? 'N/A',
            sortable: true,
            width: "200px"
        },
        {
            name: "Request Type",
            selector: row => row.type ?? 'N/A',
            sortable: true,
            width: "200px"
        },
        {
            name: "Status",
            selector: row => row.status ?? 'N/A',
            cell: row => <span className={`px-2 py-1 rounded ${row.statusClass}`}>{row.status}</span>,
            sortable: true,
        },
        {
            name: "Date",
            selector: row => new Date(row.createdAt).toLocaleDateString(),
            sortable: true,
        },
        {
            name: "Actions",
            cell: row => (
                <div className="flex">
                    <div
                        onClick={() => navigate(`/vendor-requests/edit?editId=${row._id}&requestToUpdate=${encodeURIComponent(row.type)}`)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="gray" />
                    </div>
                </div>
            ),
            width: "150px"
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
        <div className="container-fluid content-inner mt-n4 py-0">
            <div className="page-header flex justify-between items-center">
                <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                    Duuitt Request List
                </h1>
                <button
                    onClick={() => setShowPendingOnly(!showPendingOnly)}
                    className="px-6 py-2 bg-green-600 text-white font-semibold rounded-full shadow-sm hover:bg-green-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                    {showPendingOnly ? "Show All Requests" : "Show Pending Only"}
                </button>
            </div>
            <div className="row mt-4">
                <div className="col-sm-12">
                    <div className="card">
                        <div className="card-body px-0 py-2">
                            <DataTable
                                columns={columns}
                                data={vendorsData}
                                progressPending={loading}
                                pagination
                                paginationPerPage={25}
                                highlightOnHover
                                noDataComponent="No records available"
                                paginationRowsPerPageOptions={[10, 25, 50]}
                                paginationComponentOptions={{
                                    rowsPerPageText: 'Rows per page:',
                                    rangeSeparatorText: 'of',
                                }}
                                customStyles={{
                                    rows: { style: { borderBottom: '1px solid #e5e7eb', fontSize: 14 } },
                                    headRow: { style: { fontWeight: 500, fontSize: 18, color: '#fff', backgroundColor: 'green' } },
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


export default AllVendorRequest;
