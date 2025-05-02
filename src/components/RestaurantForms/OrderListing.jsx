import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import apiRequest from '../../lib/utils/apiInstance';
import formatDate from '../../helpers/formatDate';
import OrderDateFormat from '../../helpers/OrderDateFormat';
import Icon from '@mdi/react';
import { mdiCart, mdiClipboardList, mdiCreditCard, mdiCurrencyInr, mdiDomain, mdiEye } from '@mdi/js';
import { useNavigate } from 'react-router-dom';
import SearchFilter from '../pagination/SearchFilter';
import { BeatLoader } from 'react-spinners';
import * as XLSX from 'xlsx';

const OrderListing = ({ restaurant_id }) => {
    const [loading, setLoading] = useState(false);
    const [ordersData, setOrderData] = useState([]);
    const [searchValue, setSearchValue] = useState(""); // 🔹 Search input state
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const fetchOrder = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await apiRequest('POST', '/food-order/orders-of-restaurant', { restaurant_id });
            setOrderData(response.data.data || []);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch orders. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (restaurant_id) {
            fetchOrder();
        }
    }, [restaurant_id]);

    // 🔹 Function to determine status color
    const getStatusColor = (status) => {
        switch (status) {
            case "waiting_for_confirmation":
                return "bg-yellow-500";
            case "completed":
                return "bg-green-500";
            case "canceled":
                return "bg-red-500";
            case "declined":
                return "bg-gray-500";
            default:
                return "bg-blue-500";
        }
    };

    // 🔹 Define table columns
    const columns = [
        {
            name: 'Sr. no',
            selector: (row, index) => index + 1,
            sortable: true,
            width: "100px"
        },
        {
            name: 'Order ID',
            selector: (row) => row.order_id,
            sortable: true,
            width: "150px"
        },
        {
            name: 'User Name',
            selector: (row) => row.customer?.name ?? "N/A",
            sortable: true,
        },
        {
            name: 'Invoice Number',
            selector: (row) => row.invoice_no,
            sortable: true,
        },
        {
            name: 'Amount Received',
            selector: (row) => row.amount_recived,
            sortable: true,
            cell: (row) => (
                <div className="flex items-center">
                    <Icon path={mdiCurrencyInr} size={.5} color="black" />
                    <span>{row.amount_recived}</span>
                </div>
            ),
            width: "180px",
        },
        {
            name: 'Status',
            selector: (row) => row.status ?? "N/A", // Fallback for undefined status
            sortable: true,
            cell: (row) => (
                <span className={`px-3 text-white text-sm flex-wrap ${getStatusColor(row.status ?? "")}`}>
                    {row.status ? row.status.replace(/_/g, " ") : "N/A"}
                </span>
            ),
            width: "150px",
        },
        {
            name: 'Created At',
            selector: (row) => OrderDateFormat(row.createdAt),
            sortable: true,
        },
        {
            name: 'Actions',
            cell: (row) => (
                <div className="flex gap-4">
                    <div title="View Order Details" onClick={() => navigate('/orders/view-orderDetails', { state: { order: row } })} className="cursor-pointer">
                        <Icon path={mdiEye} size={1} color="gray" />
                    </div>
                </div>
            ),
        }
    ];
    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(ordersData.map(order => ({
            'Order ID': order.order_id,
            'User Name': order.customer?.name || "N/A",
            'Invoice Number': order.invoice_no,
            'Amount Received': order.amount_recived,
            'Status': order.status?.replace(/_/g, ' ') || "N/A",
            'Created At': OrderDateFormat(order.createdAt),
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
        XLSX.writeFile(workbook, 'Orders_List.xlsx');
    };

    // 🔹 Filter orders based on search value
    const filteredOrders = ordersData.filter(order => {
        return (
            (order.customer?.name || "").toLowerCase().includes(searchValue.toLowerCase()) ||
            (order.invoice_no || "").toLowerCase().includes(searchValue.toLowerCase()) ||
            (order.status || "").toLowerCase().includes(searchValue.toLowerCase())
        );
    });

    if (loading) {
        return (
            <div className="flex fixed top-0 left-0 z-[999999] items-center justify-center h-screen max-auto w-full">
                <BeatLoader color="#4CAF50" size={15} />
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header mb-7 flex flex-wrap justify-between items-center">
                <span className="text-xl font-semibold mt-4">Order Listing</span>
            </div>

            <div className="bg-white shadow-md rounded-lg ">
                <div className="flex justify-end mb-4">
                    <button
                        onClick={exportToExcel}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                    >
                        Export to Excel
                    </button>
                </div>
                <DataTable
                    columns={columns}
                    data={filteredOrders.length > 0 ? filteredOrders : [{}]} // Ensures table headers remain visible
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    subHeader
                    subHeaderComponent={<SearchFilter setSearchValue={setSearchValue} searchValue={searchValue} />}
                    noDataComponent={
                        <div className="py-4 text-gray-600 font-semibold text-center">No matching orders found</div>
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
                                fontSize: 14,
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

export default OrderListing;
