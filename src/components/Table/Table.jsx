import React, { useState, useEffect } from "react";
import SvgIcon from "../../lib/SvgIcon/SvgIcon";
import Input from "../Input/Input";
import { useLocation } from "react-router-dom";

const Table = ({ columns, headers, data, actions, rowKey, className, showPendingOnly }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [filteredData, setFilteredData] = useState([]);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isFilterActive, setIsFilterActive] = useState(false); // Filter state
    const location = useLocation();

    // Check if the current path is 'vendor-requests/all'
    const isVendorRequestsRoute = location.pathname === '/vendor-requests/all';

    useEffect(() => {
        let filtered = data;

        // Apply "Request To Update" filter if active
        if (isFilterActive || showPendingOnly) {
            filtered = filtered.filter((row) => row.status === "Pending");
        }

        // Apply search query filter
        filtered = filtered.filter((row) =>
            headers.some((header) =>
                String(row[header.toLowerCase().replace(/\s/g, "_")])
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase())
            )
        );

        setFilteredData(filtered);
        setCurrentPage(1); // Reset to first page when data changes
    }, [searchQuery, data, headers, isFilterActive, showPendingOnly]);

    // Function to determine the status class
    const getStatusClass = (status) => {
        if (status === 'Pending') return 'bg-yellow-400'; // Yellow for Pending
        if (status === 'Approved') return 'bg-green-400'; // Green for Approved
        if (status === 'Rejected') return 'bg-red-400'; // Red for Rejected
        return 'bg-gray-300'; // Default gray
    };

    // Pagination
    const startIndex = (currentPage - 1) * rowsPerPage;
    const currentPageData = filteredData.slice(startIndex, startIndex + rowsPerPage);
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    return (
        <div className={`overflow-x-auto shadow-lg bg-white rounded-lg ${className}`}>
            <div className="p-4 flex justify-between items-center">
                <div>
                    <label htmlFor="rows" className="font-semibold">
                        Show:{" "}
                    </label>
                    <select
                        id="rows"
                        value={rowsPerPage}
                        onChange={(e) => setRowsPerPage(Number(e.target.value))}
                        className="border rounded bg-white px-2 py-3"
                    >
                        {[10, 25, 50, 100].map((num) => (
                            <option key={num} value={num}>
                                {num}
                            </option>
                        ))}
                    </select>
                    <span className="pl-2">entries</span>
                </div>

                <div className="flex items-center gap-[10px]">
                    <Input
                        id="search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search..."
                    />
                    {isVendorRequestsRoute && (
                        <button
                            onClick={() => setIsFilterActive((prev) => !prev)}
                            className="px-4 py-2 bg-sky-500 text-white rounded"
                        >
                            {isFilterActive ? "Show All Request" : "Show Pending Requests"}
                        </button>
                    )}

                    {showPendingOnly && isVendorRequestsRoute && (
                        <span className="ml-4 text-sm text-gray-500">
                            Showing only "Pending" requests
                        </span>
                    )}
                </div>
            </div>

            {/* Table */}
            <table className="table-auto w-full text-left">
                <thead>
                    <tr className="bg-sky-500 text-white font-sm py-4 px-6">
                        {headers.map((header, index) => (
                            <th key={index} className="px-4 py-2 border-b border-gray-200">
                                {header}
                            </th>
                        ))}
                        {actions && (
                            <th className="px-4 py-2 text-sm font-semibold border-b">
                                Actions
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {currentPageData.length > 0 ? (
                        currentPageData.map((row, index) => (
                            <tr key={row[rowKey] || index}>
                                {headers.map((header, headerIndex) => (
                                    <td key={headerIndex} className="px-4 py-2 border-b border-gray-200">
                                        {header === "Sr.No"
                                            ? startIndex + index + 1
                                            : header === "Status"
                                            ? (
                                                <span className={`px-4 py-2 text-white rounded ${getStatusClass(row.status)}`}>
                                                    {row.status}
                                                </span>
                                            )
                                            : row[header.toLowerCase().replace(/\s/g, "_")] || "-"}
                                    </td>
                                ))}
                                {actions && (
                                    <td className="px-4 py-2 text-sm border-b">
                                        {actions.map((action, actionIndex) => (
                                            <button
                                                key={actionIndex}
                                                onClick={() => action.onClick(row)}
                                                className={`px-2 py-1 rounded-md text-sm ${action.className}`}
                                            >
                                                <SvgIcon name={action?.label} />
                                            </button>
                                        ))}
                                    </td>
                                )}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={headers.length + (actions ? 1 : 0)} className="text-center py-4">
                                No data available
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination */}
            {filteredData.length > rowsPerPage && (
                <div className="flex justify-between items-center p-4">
                    <span>
                        Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredData.length)} of{" "}
                        {filteredData.length} entries
                    </span>
                    <div>
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className={`px-3 py-1 mx-1 border-slate-200 rounded ${currentPage === 1 ? "bg-gray-300" : ""}`}
                        >
                            Previous
                        </button>
                        {Array.from({ length: totalPages }, (_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentPage(index + 1)}
                                className={`px-3 py-1 mx-1 border-slate-200 rounded ${currentPage === index + 1 ? "bg-green-600 text-white" : ""}`}
                            >
                                {index + 1}
                            </button>
                        ))}
                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className={`px-3 py-1 mx-1 border-slate-200 rounded ${currentPage === totalPages ? "bg-gray-300" : ""}`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Table;
