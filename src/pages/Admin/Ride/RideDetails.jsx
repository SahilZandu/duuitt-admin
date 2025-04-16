import { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import RideInfoModal from "../../../components/Modal/RideInfoModal";
import apiRequest from '../../../lib/utils/apiInstance';
import Icon from '@mdi/react';
import { mdiPencil, mdiTrashCan, mdiEyeOff, mdiTune } from '@mdi/js';

const RideDetails = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalRows, setTotalRows] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const [modalData, setModalData] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [userID, setUserID] = useState(null);
    const [isColumnSelectorOpen, setIsColumnSelectorOpen] = useState(false);
    const [visibleColumns, setVisibleColumns] = useState({
        user: true,
        phone: true,
        profile_pic: true,
        aadhar: true,
        vehicle_info: true,
        vehicle_license: true,
        vehicle_insurance: true,
        pan: true,
        rc: true,
        pcc: true,
        bank_detail: true,
    });

    // Fetch ride details with pagination
    const fetchRideDetails = async (pageNumber, perPageCount) => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest("GET", `/riders?limit=${perPageCount}&page=${pageNumber}`);

            if (response.data) {
                setUsers(response.data.data?.riders || []); // Update state with new page data
                setTotalRows(response.data?.data.total || 0);
            }
        } catch (err) {
            console.error("Error fetching ride details:", err);
            setError("Failed to fetch ride details.");
        } finally {
            setLoading(false);
        }
    };

    // Fetch data when component mounts and on page/perPage change
    useEffect(() => {
        fetchRideDetails(page, perPage);
    }, [page, perPage]);

    const handlePageChange = (newPage) => {
        setPage(newPage);  // This will trigger useEffect to fetch new data
    };

    const handlePerRowsChange = (newPerPage, newPage) => {
        setPerPage(newPerPage);
        setPage(newPage); // Ensure it resets to the new page
    };

    const renderStatus = (status) => {
        const statusClasses = {
            approved: "bg-green-500 text-white",
            pending: "bg-gray-500 text-white",
            "Fill Detail": "bg-red-500 text-white",
        };

        const formattedStatus = status
            ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
            : "Pending";

        return (
            <span className={`px-3 py-1 rounded-md text-sm font-medium cursor-pointer ${statusClasses[status] || "bg-gray-300 text-black"}`}>
                {formattedStatus}
            </span>
        );
    };

    const openModal = (row, user, docType) => {
        setUserID(row._id);
        setModalData({ user, docType });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalData(null);
    };

    const onUpdate = (riderId, docType, updatedData) => {
        setUsers((prevUsers) =>
            prevUsers.map((user) =>
                user._id === riderId
                    ? {
                        ...user,
                        [docType]: { ...user[docType], ...updatedData }, // Merge status update
                    }
                    : user
            )
        );
    };

    const toggleColumnSelector = () => {
        setIsColumnSelectorOpen(!isColumnSelectorOpen);
    };

    const toggleColumnVisibility = (columnId) => {
        setVisibleColumns(prev => ({
            ...prev,
            [columnId]: !prev[columnId]
        }));
    };

    const allColumns = [
        {
            id: "user",
            name: "User",
            selector: (row) => row.name,
            sortable: true,
            width: "180px",
        },
        {
            id: "phone",
            name: "Phone",
            selector: (row) => row.phone,
            width: "150px",
        },
        {
            id: "profile_pic",
            name: "Profile Photo",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.profile_pic ? (
                        <div className="cursor-pointer" onClick={() => openModal(row, row, "profile")}>
                            <img
                                src={`https://duuitt.hashsoft.io/${row.profile_pic}`}
                                alt="Profile"
                                className="w-10 h-10 rounded-full"
                                crossOrigin="anonymous"
                            />
                        </div>
                    ) : (
                        <span className="text-gray-500">N/A</span>
                    )}
                </div>
            ),
            width: "130px",
            center: true,
        },
        {
            id: "aadhar",
            name: "Aadhaar Status",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.aadhar?.aadhar_number ? (
                        <>
                            <div>{renderStatus(row.aadhar?.status || "Pending")}</div>
                            <Icon
                                path={mdiPencil}
                                size={0.8}
                                className="text-blue-500 cursor-pointer"
                                onClick={() => openModal(row, row?.aadhar, "aadhar")}
                            />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "vehicle_info",
            name: "Vehicle Type",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.vehicle_info?.vehicle_number ? (
                        <>
                            <div className="" >
                                {renderStatus(row.vehicle_info?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row?.vehicle_info, "vehicleType")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "vehicle_license",
            name: "Driving License",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.vehicle_license?.license_number ? (
                        <>
                            <div className="" >
                                {renderStatus(row.vehicle_license?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row?.vehicle_license, "vehicle_license")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "vehicle_insurance",
            name: "Vehicle Insurance",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.vehicle_insurance?.expiry_date ? (
                        <>
                            <div className="" >
                                {renderStatus(row.vehicle_insurance?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row.vehicle_insurance, "vehicle_insurance")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "pan",
            name: "PAN Card",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.pan?.pan_number ? (
                        <>
                            <div className="" >
                                {renderStatus(row.pan?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row.pan, "pan")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "rc",
            name: "Registration",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.rc?.expiry_date ? (
                        <>
                            <div className="" >
                                {renderStatus(row.rc?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row.rc, "rc")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "pcc",
            name: "Police Verification",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.pcc?.expiry_date ? (
                        <>
                            <div className="" >
                                {renderStatus(row.pcc?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row?.pcc, "pcc")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "180px",
            center: true,
        },
        {
            id: "bank_detail",
            name: "Bank Details",
            cell: (row) => (
                <div className="flex items-center gap-2">
                    {row.bank_detail?.rider_id ? (
                        <>
                            <div className="" >
                                {renderStatus(row.bank_detail?.status || "Pending")}
                            </div>
                            <Icon path={mdiPencil} size={0.8} className="text-blue-500 cursor-pointer" onClick={() => openModal(row, row?.bank_detail, "bank_detail")} />
                        </>
                    ) : (
                        <span className="text-gray-500">Not Uploaded</span>
                    )}
                </div>
            ),
            width: "150px",
            center: true,
        },
    ];

    // Filter columns based on visibility settings
    const columns = allColumns.filter(column => visibleColumns[column.id]);

    return (
        <div className="p-6">
            <h1 className="text-2xl font-semibold mb-4">Rider Documents</h1>
            <div className="bg-white shadow-md rounded-lg p-4">
                <div className="flex justify-end mb-4 relative">
                    <button 
                        onClick={toggleColumnSelector}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                        <Icon path={mdiTune} size={0.8} className="mr-2" />
                        Hide/Show Columns
                    </button>
                    
                    {isColumnSelectorOpen && (
                        <div className="absolute top-12 right-0 z-10 bg-white shadow-lg rounded-md p-4 border border-gray-200 w-64">
                            <h3 className="font-medium text-lg mb-2 border-b pb-2">Toggle Columns</h3>
                            <div className="space-y-2 max-h-80 overflow-y-auto">
                                {allColumns.map(column => (
                                    <label key={column.id} className="flex items-center cursor-pointer p-2 hover:bg-gray-50 rounded">
                                        <input 
                                            type="checkbox" 
                                            checked={visibleColumns[column.id]} 
                                            onChange={() => toggleColumnVisibility(column.id)}
                                            className="form-checkbox h-5 w-5 text-green-600 mr-2"
                                        />
                                        <span>{column.name}</span>
                                    </label>
                                ))}
                            </div>
                            <div className="mt-4 pt-2 border-t flex gap-2">
                                <button 
                                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm" 
                                    onClick={() => setVisibleColumns(Object.fromEntries(allColumns.map(col => [col.id, true])))}>
                                    Show All
                                </button>
                                <button 
                                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm"
                                    onClick={() => setVisibleColumns(Object.fromEntries(allColumns.map(col => [col.id, false])))}>
                                    Hide All
                                </button>
                                <button 
                                    className="ml-auto px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                                    onClick={toggleColumnSelector}>
                                    Done
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                
                <DataTable
                    columns={columns}
                    data={users}
                    pagination
                    progressPending={loading}
                    paginationTotalRows={totalRows}
                    paginationPerPage={perPage}
                    paginationServer
                    onChangePage={handlePageChange}
                    onChangeRowsPerPage={handlePerRowsChange}
                    noDataComponent={<div className="py-4 text-gray-600">No users found</div>}
                    customStyles={{
                        rows: {
                            style: {
                                borderBottom: "1px solid #e5e7eb",
                                fontSize: 14,
                            },
                        },
                        headRow: {
                            style: {
                                fontWeight: 500,
                                fontSize: 16,
                                color: "#fff",
                                backgroundColor: "#16a34a",
                            },
                        },
                        cells: {
                            style: {
                                textAlign: "center",
                            },
                        },
                    }}
                />
            </div>

            {/* Modal for Updating Document Details */}
            {isModalOpen && modalData && (
                <RideInfoModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    user={modalData.user}
                    docType={modalData.docType}
                    userID={userID}
                    onUpdate={onUpdate}
                />
            )}
        </div>
    );
};

export default RideDetails;