import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import DataTable from 'react-data-table-component';
import apiRequest from '../../../../lib/utils/apiInstance';
import Loader from '@/components/Loader/Loader';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan, mdiMagnify } from '@mdi/js';
import { BeatLoader } from 'react-spinners';
import VendorInfo from '../../../../components/Modal/VendorInfo';


const AllVendorRequest = () => {
    const [vendorsData, setVendorsData] = useState([]);
    const [showPendingOnly, setShowPendingOnly] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [selectedRequestType, setSelectedRequestType] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [modalData, setModalData] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [userID, setUserID] = useState(null);


    useEffect(() => {
        fetchRequests();
    }, [showPendingOnly]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const response = await apiRequest("GET", "/admin/requests/all");
            let fetchedData = response?.data?.data || [];
            console.log(fetchedData, 'this is the request data15165516');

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

    // Get unique request types and statuses for filter dropdowns
    const requestTypes = useMemo(() => {
        const types = [...new Set(vendorsData.map(item => item.type).filter(Boolean))];
        return types.sort();
    }, [vendorsData]);

    const statuses = useMemo(() => {

        const statusList = [...new Set(vendorsData.map(item => item.status).filter(Boolean))];
        return statusList.sort();
    }, [vendorsData]);

    // Filter data based on search text and dropdown selections
    const filteredData = useMemo(() => {
        let filtered = vendorsData;

        // Apply search filter
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter((item) => {
                return (
                    (item.vendor?.name || '').toLowerCase().includes(searchLower) ||
                    (item.restaurant?.name || '').toLowerCase().includes(searchLower) ||
                    (item.type || '').toLowerCase().includes(searchLower) ||
                    (item.status || '').toLowerCase().includes(searchLower)
                );
            });
        }

        // Apply request type filter
        if (selectedRequestType) {
            filtered = filtered.filter(item => item.type === selectedRequestType);
        }

        // Apply status filter
        if (selectedStatus) {
            filtered = filtered.filter(item => item.status === selectedStatus);
        }

        return filtered;
    }, [vendorsData, searchText, selectedRequestType, selectedStatus]);

    const handleClearFilters = () => {
        setSearchText('');
        setSelectedRequestType('');
        setSelectedStatus('');
    };

    const hasActiveFilters = searchText || selectedRequestType || selectedStatus;

    const columns = [
        {
            name: "Sr. No",
            selector: row => row.srNo,
            sortable: true,
            width: "100px",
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
            sortable: true,
            cell: row => {
                let bgColor = '';
                switch (row.status) {
                    case 'approved':
                        bgColor = 'bg-green-500';
                        break;
                    case 'pending':
                        bgColor = 'bg-yellow-500';
                        break;
                    case 'declined':
                        bgColor = 'bg-red-500';
                        break;
                    default:
                        bgColor = 'bg-gray-400';
                }

                return (
                    <span className={`px-2 py-1 rounded text-white ${bgColor}`}>
                        {row.status}
                    </span>
                );
            }
        },
        {
            name: "Reason",
            selector: row => row.vendor?.[row.type]?.reason ?? row.reason ?? '—',
            sortable: false,
            width: "250px",
            cell: row => {
                const reason = row.vendor?.[row.type]?.reason ?? row.reason ?? '—';
                const showTooltip = reason.length > 15;
                return showTooltip ? (
                    <span title={reason}>
                        {reason.slice(0, 15)}...
                    </span>
                ) : (
                    <span>{reason}</span>
                );
            }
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
                        onClick={() => openModal(row, row, row?.type)}
                        className="cursor-pointer"
                    >
                        <Icon path={mdiPencil} size={1} color="gray" />
                    </div>
                </div>
            ),
            width: "120px"
        },
    ];


    if (loading) {
        return (
            <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
                <BeatLoader color="#4CAF50" size={15} />
            </div>
        );
    }
    const openModal = (row, user, docType) => {
        setUserID(row._id);
        setModalData({ user, docType });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalData(null);
    };
    const onUpdate = () => {
        fetchRequests();
    }
    return (
        <div className="container-fluid content-inner mt-n4 py-0">
            <div className="page-header flex justify-between items-center">
                <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-left mb-0">
                    Duuitt Request List
                </h1>
                {/* <button
                    onClick={() => setShowPendingOnly(!showPendingOnly)}
                    className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                >
                    {showPendingOnly ? "Show All Requests" : "Show Pending Only"}
                </button> */}
            </div>

            {/* Search and Filter Section */}
            <div className="mt-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex flex-wrap gap-4 items-end">
                    {/* Search Input */}
                    <div className="flex-1 min-w-[300px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Search
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Icon path={mdiMagnify} size={0.8} color="#6b7280" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search by vendor, restaurant, type, or status..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors"
                            />
                        </div>
                    </div>

                    {/* Request Type Filter */}
                    <div className="min-w-[180px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Request Type
                        </label>
                        <select
                            value={selectedRequestType}
                            onChange={(e) => setSelectedRequestType(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors bg-white"
                        >
                            <option value="">All Types</option>
                            {requestTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Status Filter */}
                    <div className="min-w-[150px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                        </label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-colors bg-white"
                        >
                            <option value="">All Statuses</option>
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status.charAt(0).toUpperCase() + status.slice(1)}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Clear Filters Button */}
                    {hasActiveFilters && (
                        <div>
                            <button
                                onClick={handleClearFilters}
                                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition"
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Results Counter */}
                <div className="mt-3 text-sm text-gray-600">
                    Showing {filteredData.length} of {vendorsData.length} requests
                    {hasActiveFilters && (
                        <span className="ml-2 text-blue-600">
                            (filtered)
                        </span>
                    )}
                </div>
            </div>

            <div className="row">
                <div className="col-sm-12">
                    <div className="card">
                        <div className="card-body px-0 py-2">
                            <DataTable
                                columns={columns}
                                data={filteredData}
                                progressPending={loading}
                                pagination
                                paginationPerPage={25}
                                highlightOnHover
                                noDataComponent={
                                    <div className="py-4 text-gray-600">
                                        {hasActiveFilters
                                            ? "No requests found matching the selected filters"
                                            : "No records available"
                                        }
                                    </div>
                                }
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

                        {isModalOpen && modalData && (
                            < VendorInfo
                                isOpen={isModalOpen}
                                onClose={closeModal}
                                user={modalData.user}
                                docType={modalData.docType}
                                userID={userID}
                                onUpdate={onUpdate}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AllVendorRequest;