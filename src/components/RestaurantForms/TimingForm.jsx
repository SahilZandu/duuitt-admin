import React, { useState, useEffect } from 'react';
import DataTable from 'react-data-table-component';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AddTiming from '../Modal/Timing/AddTiming';
const TimingForm = ({formData, restaurant_id }) => {
    console.log(restaurant_id,'formDataformDataformData')
    const [loading, setLoading] = useState(false);
    const [isAddTimingModalOpen, setIsAddTimingModalOpen] = useState(false);

    const handleAddTiming = () => {
        setIsAddTimingModalOpen(true);
    }

    const columns = [
        {
            name: 'Sr. no',
            selector: (row, index) => index + 1,
            sortable: true,
        },
        {
            name: 'Day',
            selector: (row) => row.name,
            sortable: true,
        },
        {
            name: 'Open Time',
            selector: (row) => row.type,
            sortable: true,
        },
        {
            name: 'Close Time',
            selector: (row) => row.type,
            sortable: true,
        },
        {
            name: 'Status',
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
            <div className="page-header mb-2 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold"></span>
                <div className="flex-initial px-2 mt-4">
                    <button
                        type="button"
                        onClick={handleAddTiming}
                        className="text-gray-700 hover:text-white border border-gray-700 hover:bg-green-500 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
                    >
                        Add Timing
                    </button>

                </div>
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
            <AddTiming
                isOpen={isAddTimingModalOpen}
                onClose={() => {
                    setIsAddTimingModalOpen(false);
                }}
                restaurant_id={restaurant_id}
                className="py-1"
            />
        </div>
    );
}
export default TimingForm;