import React, { useState, useEffect } from 'react';
import Button from '@/components/Button/Button';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';

const OrganizationListing = () => {
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleAddOrganization = () => {
        navigate('organization/add');
    };

    // Static columns for the DataTable
    const columns = [
        {
            name: 'Sno',
            selector: (row, index) => index + 1, // Sequential numbering
            sortable: true,
        },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-2">
                    <button
                        className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                        onClick={() => navigate(`organization/edit/${row.id}`)}
                    >
                        Edit
                    </button>
                    <button
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        onClick={() => handleDelete(row.id)}
                    >
                        Delete
                    </button>
                </div>
            ),
        },
        {
            name: 'Onboard Status',
            cell: (row) => (
                <div className="flex justify-center">
                    <label className="relative inline-block cursor-pointer">
                        <input
                            type="checkbox"
                            checked={row.onboardStatus}
                            onChange={() => handleOnboardToggle(row.id)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer-focus:ring-4 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 peer-checked:bg-green-600 transition-colors"></div>
                        <span className="absolute left-1 top-0.5 w-5 h-5 bg-white border border-gray-300 rounded-full transition-transform peer-checked:translate-x-full dark:border-gray-600"></span>
                    </label>
                </div>
            ),
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Vendor Phone',
            selector: (row) => row.vendorPhone,
        },
        {
            name: 'Vendor Name',
            selector: (row) => row.vendorName,
        },
        {
            name: 'Enter Remark',
            cell: (row) => (
                <textarea
                    value={row.remark ?? ''}
                    onChange={(e) => handleRemarkChange(row.id, e.target.value)}
                    className="w-full p-2 border rounded"
                    placeholder="Enter remark"
                />
            ),
        },
    ];

    // Example static data
    const data = [
        {
            id: 1,
            onboardStatus: false, // Initially false
            name: 'Organization A',
            vendorPhone: '123-456-7890',
            vendorName: 'Vendor A',
            remark: 'Remark for Org A',
        },
        {
            id: 2,
            onboardStatus: true, // Initially true
            name: 'Organization B',
            vendorPhone: '987-654-3210',
            vendorName: 'Vendor B',
            remark: 'Remark for Org B',
        },
        {
            id: 3,
            onboardStatus: false,
            name: 'Organization C',
            vendorPhone: '555-555-5555',
            vendorName: 'Vendor C',
            remark: 'Remark for Org C',
        },
    ];

    // Simulate loading state
    useEffect(() => {
        const timer = setTimeout(() => {
            setOrganizations(data);
            setLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    // Handle delete action
    const handleDelete = (id) => {
        const updatedOrganizations = organizations.filter((org) => org.id !== id);
        setOrganizations(updatedOrganizations);
    };

    // Toggle onboard status
    const handleOnboardToggle = (id) => {
        setOrganizations((prev) =>
            prev.map((org) =>
                org.id === id ? { ...org, onboardStatus: !org.onboardStatus } : org
            )
        );
    };

    // Handle remark change
    const handleRemarkChange = (id, newRemark) => {
        setOrganizations((prev) =>
            prev.map((org) =>
                org.id === id ? { ...org, remark: newRemark } : org
            )
        );
    };

    // Error and loading handling
    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Organization Listing</h1>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={organizations}
                    progressPending={loading}
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600">No organizations found</div>
                    }
                    paginationRowsPerPageOptions={[10, 25, 50]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                    }}
                    customStyles={{
                        rows: {
                            style: {
                                borderBottom: '1px solid #e5e7eb', // Tailwind border-gray-200
                            },
                        },
                        headRow: {
                            style: {
                                backgroundColor: '#f9fafb', // Tailwind bg-gray-100
                            },
                        },
                    }}
                />
            </div>
        </div>
    );
};
<style>

</style>
export default OrganizationListing;
