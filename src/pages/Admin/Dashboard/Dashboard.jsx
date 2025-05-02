import React, { useState } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
    const [timeframe, setTimeframe] = useState('Daily');

    const handleChange = (e) => {
        setTimeframe(e.target.value);
    };

    const dataMap = {
        Daily: [
            { name: 'Mon', sales: 400 },
            { name: 'Tue', sales: 300 },
            { name: 'Wed', sales: 500 },
            { name: 'Thu', sales: 700 },
            { name: 'Fri', sales: 600 },
            { name: 'Sat', sales: 800 },
            { name: 'Sun', sales: 300 },
        ],
        Monthly: [
            { name: 'Jan', sales: 4000 },
            { name: 'Feb', sales: 3200 },
            { name: 'Mar', sales: 4700 },
            { name: 'Apr', sales: 6000 },
        ],
        Yearly: [
            { name: '2022', sales: 30000 },
            { name: '2023', sales: 40000 },
            { name: '2024', sales: 55000 },
        ]
    };

    const stats = {
        income: "₹12,300",
        feedbacks: 28,
        complaints: 5
    };

    return (
        <div className="p-6">
            <div className="mb-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold">Sales Dashboard</h2>
                <select
                    className="border rounded px-3 py-1"
                    value={timeframe}
                    onChange={handleChange}
                >
                    <option value="Daily">Daily</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                </select>
            </div>

            <div className="bg-white shadow rounded p-4 mb-6">
                <h3 className="text-lg font-semibold mb-4">{timeframe} Sales Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dataMap[timeframe]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-100 p-4 rounded shadow">
                    <h4 className="text-lg font-medium">Daily Income</h4>
                    <p className="text-2xl font-bold">{stats.income}</p>
                </div>
                <div className="bg-blue-100 p-4 rounded shadow">
                    <h4 className="text-lg font-medium">Customer Feedbacks</h4>
                    <p className="text-2xl font-bold">{stats.feedbacks}</p>
                </div>
                <div className="bg-red-100 p-4 rounded shadow">
                    <h4 className="text-lg font-medium">Complaints</h4>
                    <p className="text-2xl font-bold">{stats.complaints}</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
