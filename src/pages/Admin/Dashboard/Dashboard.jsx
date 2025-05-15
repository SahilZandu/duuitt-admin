import React, { useEffect, useState } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Bell, User, Truck, Store, CircleDollarSign, LucideIndianRupee, ListOrderedIcon, UsersRound, ShoppingCartIcon } from 'lucide-react';
import apiRequest from '../../../lib/utils/apiInstance';
import DataTable from 'react-data-table-component';

const Dashboard = () => {
    const [timeframe, setTimeframe] = useState('Weekly');
    const [filterType, setFilterType] = useState('Today');
    const [chartData, setChartData] = useState({ Weekly: [], Monthly: [] });
    const [stats, setStats] = useState({ riders: 0, restaurants: 0, customers: 0, orders: 0, revenue: 0 });
    const [alerts, setAlerts] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [riders, setRiders] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [customMonth, setCustomMonth] = useState(new Date().getMonth());
    const [customYear, setCustomYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        let newStartDate = today;
        let newEndDate = today;

        switch (filterType) {
            case 'Today':
                break;
            case 'Yesterday': {
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                newStartDate = newEndDate = yesterday.toISOString().split('T')[0];
                break;
            }
            case 'Last 14 Days': {
                const fourteenDaysAgo = new Date(now);
                fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
                newStartDate = fourteenDaysAgo.toISOString().split('T')[0];
                break;
            }
            case 'Last 30 Days': {
                const thirtyDaysAgo = new Date(now);
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
                newStartDate = thirtyDaysAgo.toISOString().split('T')[0];
                break;
            }
            case 'Custom Month': {
                const year = customYear;
                const month = customMonth;
                const firstDay = new Date(year, month, 1);
                const lastDay = new Date(year, month + 1, 0);
                newStartDate = firstDay.toISOString().split('T')[0];
                newEndDate = lastDay.toISOString().split('T')[0];
                break;
            }
            case 'Overall':
                newStartDate = '2000-01-01';
                break;
            case 'Custom Date':
                return; // Keep manual input
            default:
                return;
        }

        setStartDate(newStartDate);
        setEndDate(newEndDate);
    }, [filterType]);

    const fetchDashboardData = async () => {
        if (!startDate || !endDate) return;

        try {
            const payload = { startDate, endDate };
            const response = await apiRequest('POST', '/admin/dashboard-data', payload);
            const apiData = response.data.data;

            setChartData({
                Weekly: apiData.weekly_sales || [],
                Monthly: apiData.monthly_sales || [],
            });

            setStats({
                orders: apiData.totalOrders || 0,
                customers: apiData.totalCustomers || 0,
                riders: apiData.totalRiders || 0,
                restaurants: apiData.totalRestaurants || 0,
                revenue: apiData.revenue || 0,
            });

            setRecentOrders(
                (apiData.recentOrders || []).map(order => (
                    console.log(order.customer_id.name, 'hello chand'), {
                        id: order.order_id || order.order_id || 'N/A',
                        customer: order.customer_id.name || 'N/A',
                        date: new Date(order.createdAt).toLocaleDateString(),
                        amount: order.total_amount || 0,
                        status: order?.status,
                        payment_mode: order?.payment_mode,
                        distance: order?.distance || 0

                    }))
            );

            setRiders(apiData.riders || []);
            setAlerts(apiData.alerts || []);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        }
    };

    useEffect(() => {
        if (startDate && endDate) {
            fetchDashboardData();
        }
    }, [startDate, endDate]);
    useEffect(() => {
        if (filterType === 'Custom Month') {
            const year = customYear;
            const month = customMonth;
            const firstDay = new Date(year, month, 1);
            const lastDay = new Date(year, month + 1, 0);
            setStartDate(firstDay.toISOString().split('T')[0]);
            setEndDate(lastDay.toISOString().split('T')[0]);
        }
    }, [customMonth, customYear, filterType]);

    const columns = [
        {
            name: 'Order ID',
            selector: (row) => row.id, // 🔄 changed from row.order_id to row.id
            sortable: true,
        },
        {
            name: 'Customer Name',
            selector: (row) => row.customer || 'N/A',
            sortable: true,
        },
        {
            name: 'Disatance (Km)',
            selector: (row) => row.distance?.toFixed(2) || '0.00',
        },
        {
            name: 'Amount (₹)',
            selector: (row) => row.amount?.toFixed(2) || '0.00',
        },
        {
            name: 'Date',
            selector: (row) => row.date || formatDate(row.createdAt),
        },
        {
            name: 'Payment Method',
            selector: (row) => row.payment_mode,
            sortable: true,
        },
        {
            name: 'Status',
            selector: (row) => row.status,
            sortable: true,
        },
    ];


    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold mb-6">Dashboard</h2>

            {/* Filter */}
            <div className="mb-4">
                <select
                    className="border rounded px-3 py-2"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                >
                    <option value="Today">Today</option>
                    <option value="Yesterday">Yesterday</option>
                    <option value="Last 14 Days">Last 14 Days</option>
                    <option value="Last 30 Days">Last 30 Days</option>
                    <option value="Custom Date">Custom Date</option>
                    <option value="Custom Month">Custom Month</option>
                    <option value="Overall">Overall</option>
                </select>
            </div>

            {filterType === 'Custom Date' && (
                <div className="flex gap-4 mb-4">
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="border px-3 py-2 rounded"
                    />
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="border px-3 py-2 rounded"
                    />
                </div>
            )}
            {filterType === 'Custom Month' && (
                <div className="flex gap-4 mb-4">
                    <select
                        value={customMonth}
                        onChange={(e) => setCustomMonth(parseInt(e.target.value))}
                        className="border px-3 py-2 rounded"
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i} value={i}>
                                {new Date(0, i).toLocaleString('default', { month: 'long' })}
                            </option>
                        ))}
                    </select>

                    <select
                        value={customYear}
                        onChange={(e) => setCustomYear(parseInt(e.target.value))}
                        className="border px-3 py-2 rounded"
                    >
                        {Array.from({ length: 10 }, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <option key={year} value={year}>{year}</option>;
                        })}
                    </select>
                </div>
            )}


            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-6">
                <StatCard label="Active Riders" icon={<Truck />} value={stats.riders} color="blue" />
                {/* <StatCard label="Active Restaurants" icon={<Store />} value={stats.restaurants} color="green" /> */}
                <StatCard className="bg-gray-300" label="Active Customers" icon={<UsersRound />} value={stats.customers} color="purple" />
                <StatCard label="Total Orders" icon={<ShoppingCartIcon />} value={stats.orders} color="yellow" />
                <StatCard label="Total Sale" icon={<LucideIndianRupee />} value={`₹${stats.revenue.toLocaleString()}`} color="red" />
            </div>

            {/* Sales Chart */}
            <div className="bg-white p-4 rounded shadow mb-6">
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData[timeframe]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <h4 className="font-semibold mb-2">Recent Orders</h4>
                <DataTable
                    columns={columns}
                    data={recentOrders}
                    // progressPending={loading}
                    pagination
                    paginationPerPage={25}
                    highlightOnHover
                    noDataComponent={
                        <div className="py-4 text-gray-600">No Recent Order found</div>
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

            {/* Alerts & Recent Orders */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
                {/* <div className="bg-white p-4 rounded shadow">
                    <h4 className="font-semibold mb-2">Alerts</h4>
                    <ul className="list-disc list-inside text-sm">
                        {alerts.length ? (
                            alerts.map((alert, index) => <li key={index}>{alert}</li>)
                        ) : (
                            <li>No alerts</li>
                        )}
                    </ul>
                </div> */}

                {/* <div className="bg-white p-4 rounded shadow">
                    <h4 className="font-semibold mb-2">Recent Orders</h4>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b">
                                <th>Order ID</th>
                                <th>Customer Name</th>
                                <th>Date</th>
                                <th>Amount (₹)</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.length ? (
                                recentOrders.map(order => (
                                    console.log("Order data:", recentOrders),
                                    <tr key={order.id} className="border-b py-2 px-2">
                                        <td>{order.id}</td>
                                        <td>{order.customer}</td>
                                        <td>{order.date}</td>
                                        <td>{order.amount.toFixed(2)}</td>
                                        <td>{order.status}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="4">No recent orders</td></tr>
                            )}
                        </tbody>
                    </table>
                </div> */}
            </div>

            {/* Rider Management */}
            <div className="bg-white p-4 rounded shadow">
                <h4 className="font-semibold mb-4">Rider Management</h4>
                <span className="text-center font-semibold mb-4">Coming Soon...</span>


                {/* <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left border-b">
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Total Rides</th>
                            <th>Rating</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {riders.length ? (
                            riders.map((rider, index) => (
                                <tr key={index} className="border-b">
                                    <td>{rider.name}</td>
                                    <td>{rider.phone}</td>
                                    <td>{rider.rides}</td>
                                    <td>{rider.rating}</td>
                                    <td>{rider.status}</td>
                                </tr>
                            ))
                        ) : (
                            <tr><td colSpan="5">No rider data</td></tr>
                        )}
                    </tbody>
                </table> */}
            </div>
        </div>
    );
};

const StatCard = ({ label, icon, value, color }) => (
    <div className="bg-white p-5 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
        <div className="flex items-center gap-4">
            <div className={`bg-${color}-100 text-${color}-600 p-3 rounded-full`}>
                {icon}
            </div>
            <div>
                <p className="text-gray-500 text-sm">{label}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
        </div>
    </div>
);

export default Dashboard;
