import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Bell,
  User,
  Truck,
  Store,
  CircleDollarSign,
  LucideIndianRupee,
  ListOrderedIcon,
  UsersRound,
  ShoppingCartIcon,
} from "lucide-react";
import apiRequest from "../../../lib/utils/apiInstance";
import DataTable from "react-data-table-component";
import StatCard from "../../../components/StateCard/StatCard";

const Dashboard = () => {
  const [chartType, setChartType] = useState("line");
  const [filterType, setFilterType] = useState("Overall");
  const [filteredChartData, setFilteredChartData] = useState([]);
  const [stats, setStats] = useState({
    riders: 0,
    restaurants: 0,
    customers: 0,
    orders: 0,
    revenue: 0,
  });
  const [alerts, setAlerts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [riders, setRiders] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customMonth, setCustomMonth] = useState(new Date().getMonth());
  const [customYear, setCustomYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const today = now.toISOString().split("T")[0];
    let newStartDate = today;
    let newEndDate = today;

    switch (filterType) {
      case "Today":
        break;
      case "Yesterday": {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        newStartDate = newEndDate = yesterday.toISOString().split("T")[0];
        break;
      }
      case "Last 14 Days": {
        const fourteenDaysAgo = new Date(now);
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
        newStartDate = fourteenDaysAgo.toISOString().split("T")[0];
        break;
      }
      case "Last 30 Days": {
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
        newStartDate = thirtyDaysAgo.toISOString().split("T")[0];
        break;
      }
      case "Custom Month": {
        const year = customYear;
        const month = customMonth;
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        newStartDate = firstDay.toISOString().split("T")[0];
        newEndDate = lastDay.toISOString().split("T")[0];
        break;
      }
      case "Overall":
        newStartDate = "2000-01-01";
        break;
      case "Custom Date":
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
      const response = await apiRequest(
        "POST",
        "/admin/dashboard-data",
        payload
      );
      const apiData = response.data.data;

      // Set filtered chart data based on the selected date range
      setFilteredChartData(apiData.daily_sales || apiData.weekly_sales || []);

      setStats({
        orders: apiData.totalOrders || 0,
        customers: apiData.totalCustomers || 0,
        riders: apiData.totalRiders || 0,
        restaurants: apiData.totalRestaurants || 0,
        revenue: apiData.revenue || 0,
      });

      setRecentOrders(
        (apiData.recentOrders || []).map(
          (order) => (
            console.log(order.customer_id.name, "hello chand"),
            {
              _id: order._id,
              id: order.order_id || order.order_id || "N/A",
              customer: order.customer || "N/A",
              date: new Date(order.createdAt).toLocaleDateString(),
              amount: order.total_amount || 0,
              status: order?.status,
              payment_mode: order?.payment_mode,
              distance: order?.distance || 0,
              order_type: order?.order_type || "N/A",
            }
          )
        )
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
    if (filterType === "Custom Month") {
      const year = customYear;
      const month = customMonth;
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      setStartDate(firstDay.toISOString().split("T")[0]);
      setEndDate(lastDay.toISOString().split("T")[0]);
    }
  }, [customMonth, customYear, filterType]);

  const columns = [
    {
      name: "Order ID",
      selector: (row) => row.id, // 🔄 changed from row.order_id to row.id
      sortable: true,
    },
    {
      name: "Order Type",
      selector: (row) => row.order_type || "N/A",
      sortable: true,
    },
    {
      name: "Customer Name",
      selector: (row) => row.customer || "N/A",
      sortable: true,
    },
    {
      name: "Disatance (Km)",
      selector: (row) => row.distance || "0.00",
    },
    {
      name: "Amount (₹)",
      selector: (row) => row.amount?.toFixed(2) || "0.00",
    },
    {
      name: "Date",
      selector: (row) => row.date,
    },
    {
      name: "Payment Method",
      selector: (row) => row.payment_mode,
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
    },
    {
      name: "Actions",
      cell: (row) => (
        <a
          href={`/orders/view/${row._id}`}
          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium shadow text-center"
        >
          View
        </a>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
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

      {filterType === "Custom Date" && (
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
      {filterType === "Custom Month" && (
        <div className="flex gap-4 mb-4">
          <select
            value={customMonth}
            onChange={(e) => setCustomMonth(parseInt(e.target.value))}
            className="border px-3 py-2 rounded"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {new Date(0, i).toLocaleString("default", { month: "long" })}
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
              return (
                <option key={year} value={year}>
                  {year}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-6">
        <StatCard
          label="Active Riders"
          icon={<Truck />}
          value={stats.riders}
          color="blue"
        />
        {/* <StatCard label="Active Restaurants" icon={<Store />} value={stats.restaurants} color="green" /> */}
        <StatCard
          className="bg-gray-300"
          label="Active Customers"
          icon={<UsersRound />}
          value={stats.customers}
          color="purple"
        />
        <StatCard
          label="Total Orders"
          icon={<ShoppingCartIcon />}
          value={stats.orders}
          color="yellow"
        />
        <StatCard
          label="Total Sale"
          icon={<LucideIndianRupee />}
          value={`₹${stats.revenue.toLocaleString()}`}
          color="red"
        />
      </div>

      {/* Sales Chart */}
      <div className="bg-white p-4 md:p-6 rounded-lg shadow-md mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h4 className="font-semibold text-xl text-gray-800">
            Sales Analytics - {filterType}
          </h4>

          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setChartType("line")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                chartType === "line"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Line
            </button>
            <button
              onClick={() => setChartType("bar")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                chartType === "bar"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Bar
            </button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={350}>
          {chartType === "line" ? (
            <LineChart data={filteredChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                yAxisId="left"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="line" />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="sales"
                stroke="#10b981"
                strokeWidth={3}
                name="Sales (₹)"
                dot={{ fill: "#10b981", r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="orders"
                stroke="#3b82f6"
                strokeWidth={3}
                name="Orders"
                dot={{ fill: "#3b82f6", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          ) : (
            <BarChart data={filteredChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                yAxisId="left"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6b7280"
                style={{ fontSize: "12px" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              />
              <Legend wrapperStyle={{ paddingTop: "20px" }} iconType="rect" />
              <Bar
                yAxisId="left"
                dataKey="sales"
                fill="#10b981"
                name="Sales (₹)"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                yAxisId="right"
                dataKey="orders"
                fill="#3b82f6"
                name="Orders"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          )}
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
            rowsPerPageText: "Rows per page:",
            rangeSeparatorText: "of",
          }}
          customStyles={{
            rows: {
              style: {
                borderBottom: "1px solid #e5e7eb",
                fontSize: 14,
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
      {/* <div className="bg-white p-4 rounded shadow">
        <h4 className="font-semibold mb-4">Rider Management</h4>
        <span className="text-center font-semibold mb-4">Coming Soon...</span>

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
                </table>
      </div> */}
    </div>
  );
};

export default Dashboard;
