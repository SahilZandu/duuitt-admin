import React, { useState } from "react";
import DataTable from "react-data-table-component";
import AddTiming from '../Modal/Timing/AddTiming';

const TimingForm = ({ formData, restaurant_id }) => {
    console.log('hellllo', formData)
    const [loading, setLoading] = useState(false);
    const [isAddTimingModalOpen, setIsAddTimingModalOpen] = useState(false);
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const handleAddTiming = () => {
        setIsAddTimingModalOpen(true);
    };


    let formattedTimings = [];

    if (formData?.timings?.all_days) {
        formattedTimings = dayNames.map((day, index) => {
            const timingData = formData.timings.all_days.timings?.[0] || {};
            console.log(formData, 'fsdafssdfafsdfads')
            return {
                id: index + 1,
                day: day,
                open_time: timingData.open_times || 'N/A',
                close_time: timingData.close_time || 'N/A',
                status: formData?.timings?.all_days?.outlet_status ? 'Open' : 'Closed',
            };
        });
    } else if (formData?.timings?.specified?.length) {
        formattedTimings = formData.timings.specified
            .filter(item => item.outlet_status) 
            .map((item, index) => {
                console.log("Mapping:", item);
                return {
                    id: index + 1,
                    day: dayNames[item?.timings[0]?.days_of_week] || 'Invalid Day',
                    open_time: item.timings?.length ? item.timings[0].open_times : 'N/A',
                    close_time: item.timings?.length ? item.timings[0].close_time : 'N/A',
                    status: 'Open', // ✅ Only open days are shown, so status is always 'Open'
                };
            });

    }

    const columns = [
        {
            name: "Sr. no",
            selector: (row) => row.id,
            sortable: true,
        },
        {
            name: "Day",
            selector: (row) => row.day,
            sortable: true,
        },
        {
            name: "Open Time",
            selector: (row) => row.open_time,
            sortable: true,
        },
        {
            name: "Close Time",
            selector: (row) => row.close_time,
            sortable: true,
        },
        {
            name: "Status",
            selector: (row) => row.status,
            sortable: true,
        },
    ];

    return (
        <div className="page">
            <div className="page-header mb-2 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold">Restaurant Timings</span>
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
                    data={formattedTimings ?? []}
                    pagination
                    paginationPerPage={7}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600 font-semibold">No timings found</div>
                    }
                    paginationRowsPerPageOptions={[7, 14, 30]}
                    paginationComponentOptions={{
                        rowsPerPageText: "Rows per page:",
                        rangeSeparatorText: "of",
                    }}
                    customStyles={{
                        rows: {
                            style: {
                                borderBottom: "1px solid #e5e7eb",
                                fontSize: 12,
                            },
                        },
                        headRow: {
                            style: {
                                fontWeight: 500,
                                fontSize: 14,
                                color: "#fff",
                                backgroundColor: "green",
                            },
                        },
                    }}
                />
            </div>
            <AddTiming
                isOpen={isAddTimingModalOpen}
                onClose={() => setIsAddTimingModalOpen(false)}
                restaurant_id={restaurant_id}
                vendor_id={formData.vendor_id} // Pass vendor_id here
                className="py-1"
            />
        </div>
    );
};

export default TimingForm;
