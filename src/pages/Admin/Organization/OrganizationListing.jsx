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
            name: 'ID',
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Email',
            selector: (row) => row.email,
        },
        {
            name: 'Phone',
            selector: (row) => row.phone,
        },
        {
            name: 'Address',
            selector: (row) => row.address,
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
    ];

    // Example static data
    const data = [
        {
            id: 1,
            name: 'Organization A',
            email: 'contact@orga.com',
            phone: '123-456-7890',
            address: '123 Main St, City A',
        },
        {
            id: 2,
            name: 'Organization B',
            email: 'info@orgb.com',
            phone: '987-654-3210',
            address: '456 Elm St, City B',
        },
        {
            id: 3,
            name: 'Organization C',
            email: 'hello@orgc.com',
            phone: '555-555-5555',
            address: '789 Maple St, City C',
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

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <h1 className="text-2xl font-semibold">Organization Listing</h1>
                <Button
                    onClick={handleAddOrganization}
                    className="px-4 py-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600"
                >
                    Add Organization
                </Button>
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

export default OrganizationListing;
