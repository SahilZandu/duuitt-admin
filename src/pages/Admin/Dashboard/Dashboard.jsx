import React, { useState } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Bell, User, Truck, Store } from 'lucide-react';

const Dashboard = () => {
    const [timeframe, setTimeframe] = useState('Weekly');

    const handleChange = (e) => {
        setTimeframe(e.target.value);
    };

    const chartData = {
        Weekly: [
            { name: 'Mon', sales: 4000 },
            { name: 'Tue', sales: 3800 },
            { name: 'Wed', sales: 9000 },
            { name: 'Thu', sales: 7000 },
            { name: 'Fri', sales: 8500 },
            { name: 'Sat', sales: 9500 },
            { name: 'Sun', sales: 11000 },
        ],
        Monthly: [
            { name: 'Week 1', sales: 10000 },
            { name: 'Week 2', sales: 18000 },
            { name: 'Week 3', sales: 14000 },
            { name: 'Week 4', sales: 21000 },
        ],
    };

    const stats = {
        riders: 120,
        restaurants: 45,
        customers: 3500,
        orders: 850,
    };

    const alerts = [
        '1 rider with low rating',
        '5 delayed orders'
    ];

    const recentOrders = [
        { id: '#10234', customer: 'Rahul', date: '04/10/2024', amount: 28.00 },
        { id: '#10233', customer: 'Ananya', date: '04/09/2024', amount: 18.50 },
        { id: '#10232', customer: 'Vishal', date: '04/09/2024', amount: 32.00 },
        { id: '#10231', customer: 'Simran', date: '04/09/2024', amount: 40.00 },
    ];

    const riders = [
        { name: 'Akash', phone: '+91 9876543210', rides: 500, rating: 4.8, status: 'Active' },
        { name: 'Priya', phone: '+91 8755432100', rides: 450, rating: 4.7, status: 'Active' },
        { name: 'Rohit', phone: '+91 7654321098', rides: 300, rating: 4.2, status: 'Inactive' },
        { name: 'Sunita', phone: '+91 6543210997', rides: 250, rating: 4.5, status: 'Active' },
    ];

    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold mb-6">Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded shadow flex items-center gap-4">
                    <Truck className="text-blue-600" />
                    <div>
                        <p className="text-sm">Active Riders</p>
                        <p className="text-xl font-bold">{stats.riders}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded shadow flex items-center gap-4">
                    <Store className="text-blue-600" />
                    <div>
                        <p className="text-sm">Active Restaurants</p>
                        <p className="text-xl font-bold">{stats.restaurants}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded shadow flex items-center gap-4">
                    <User className="text-blue-600" />
                    <div>
                        <p className="text-sm">Active Customers</p>
                        <p className="text-xl font-bold">{stats.customers.toLocaleString()}</p>
                    </div>
                </div>
                <div className="bg-white p-4 rounded shadow flex items-center gap-4">
                    <Bell className="text-blue-600" />
                    <div>
                        <p className="text-sm">Total Orders</p>
                        <p className="text-xl font-bold">{stats.orders}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow mb-6">
                <div className="flex justify-between mb-4">
                    <h3 className="text-lg font-semibold">Revenue</h3>
                    <select
                        className="border rounded px-3 py-1"
                        value={timeframe}
                        onChange={handleChange}
                    >
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                    </select>
                </div>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded shadow">
                    <h4 className="font-semibold mb-2">Alerts</h4>
                    <ul className="list-disc list-inside text-sm">
                        {alerts.map((alert, index) => <li key={index}>{alert}</li>)}
                    </ul>
                </div>
                <div className="bg-white p-4 rounded shadow">
                    <h4 className="font-semibold mb-2">Recent Orders</h4>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left border-b">
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Amount (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map(order => (
                                <tr key={order.id} className="border-b">
                                    <td>{order.id}</td>
                                    <td>{order.customer}</td>
                                    <td>{order.date}</td>
                                    <td>{order.amount.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow">
                <h4 className="font-semibold mb-4">Rider Management</h4>
                <table className="w-full text-sm">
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
                        {riders.map((rider, index) => (
                            <tr key={index} className="border-b">
                                <td>{rider.name}</td>
                                <td>{rider.phone}</td>
                                <td>{rider.rides}</td>
                                <td>{rider.rating}</td>
                                <td>{rider.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Dashboard;