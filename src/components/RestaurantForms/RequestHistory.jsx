import React, { useState } from 'react';
import DataTable from 'react-data-table-component';

const RequestHistory = ({ restaurant_id }) => {
    const [loading, setLoading] = useState(false);

    const columns = [
        {
            name: 'Sr. no',
            selector: (row, index) => index + 1, // Sequential numbering
            sortable: true,
        },
        {
            name: 'Name',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Veg/Non-Veg',
            selector: (row) => row.type,
            sortable: true,
        },
    ];

    // **Static Data**
    const data = [
        { id: 1, name: 'vicky', type: 'Veg' },
        { id: 2, name: 'jassi', type: 'Non-Veg' },
        { id: 3, name: 'rishu', type: 'Veg' },
        { id: 4, name: 'shiv', type: 'Non-Veg' },
    ];

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold mt-4">Request Listing</span>
            </div>

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <DataTable
                    columns={columns}
                    data={data} 
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600 font-semibold">No products found</div>
                    }
                    paginationRowsPerPageOptions={[10, 25, 50]}
                    paginationComponentOptions={{
                        rowsPerPageText: 'Rows per page:',
                        rangeSeparatorText: 'of',
                    }}
                    customStyles={{
                        rows: {
                            style: {
                                borderBottom: '1px solid #e5e7eb',
                                fontSize: 12,
                            },
                        },
                        headRow: {
                            style: {
                                fontWeight: 500,
                                fontSize: 14,
                                color: '#fff',
                                backgroundColor: 'green',
                            },
                        },
                    }}
                />
            </div>
        </div>
    );
};

export default RequestHistory;
