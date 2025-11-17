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
      wrap: true,
      minWidth: "100px",
    },
    {
      name: "Order Type",
      selector: (row) => row.order_type || "N/A",
      sortable: true,
      wrap: true,
      minWidth: "100px",
      omit: window.innerWidth < 768,
    },
    {
      name: "Customer Name",
      selector: (row) => row.customer || "N/A",
      sortable: true,
      wrap: true,
      minWidth: "120px",
    },
    {
      name: "Distance (Km)",
      selector: (row) => row.distance || "0.00",
      wrap: true,
      minWidth: "90px",
      omit: window.innerWidth < 640,
    },
    {
      name: "Amount (₹)",
      selector: (row) => row.amount?.toFixed(2) || "0.00",
      wrap: true,
      minWidth: "100px",
    },
    {
      name: "Date",
      selector: (row) => row.date,
      wrap: true,
      minWidth: "100px",
      omit: window.innerWidth < 1024,
    },
    {
      name: "Payment",
      selector: (row) => row.payment_mode,
      sortable: true,
      wrap: true,
      minWidth: "100px",
      omit: window.innerWidth < 768,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      wrap: true,
      minWidth: "100px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <a
          href={`/orders/view/${row._id}`}
          className="bg-blue-500 hover:bg-blue-600 text-white px-2 sm:px-3 py-1 rounded-md text-xs font-medium shadow text-center inline-block"
          target="_blank"
        >
          View
        </a>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
      minWidth: "80px",
    },
  ];

  return (
    <div className="p-4 sm:p-6">
      <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Dashboard</h2>

      {/* Filter */}
      <div className="mb-4">
        <select
          className="w-full sm:w-auto border rounded px-3 py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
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
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full sm:w-auto border px-3 py-2 rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full sm:w-auto border px-3 py-2 rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      )}
      {filterType === "Custom Month" && (
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4">
          <select
            value={customMonth}
            onChange={(e) => setCustomMonth(parseInt(e.target.value))}
            className="w-full sm:w-auto border px-3 py-2 rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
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
            className="w-full sm:w-auto border px-3 py-2 rounded text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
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
      <div className="bg-white p-4 md:p-6 rounded-lg shadow-md mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
          <h4 className="font-semibold text-lg sm:text-xl text-gray-800">
            Sales Analytics - {filterType}
          </h4>

          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setChartType("line")}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                chartType === "line"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Line
            </button>
            <button
              onClick={() => setChartType("bar")}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                chartType === "bar"
                  ? "bg-white text-green-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              Bar
            </button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300} className="sm:!h-[350px]">
          {chartType === "line" ? (
            <LineChart data={filteredChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                stroke="#6b7280"
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                yAxisId="left"
                stroke="#6b7280"
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6b7280"
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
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
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                yAxisId="left"
                stroke="#6b7280"
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6b7280"
                style={{ fontSize: "10px" }}
                tick={{ fontSize: 10 }}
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
        <h4 className="font-semibold text-lg sm:text-xl mb-3 sm:mb-4 px-4 pt-4">Recent Orders</h4>
        <div className="overflow-x-auto">
          <DataTable
            columns={columns}
            data={recentOrders}
            // progressPending={loading}
            pagination
            paginationPerPage={25}
            highlightOnHover
            responsive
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
                  fontSize: "12px",
                  minHeight: "48px",
                },
              },
              headRow: {
                style: {
                  fontWeight: 500,
                  fontSize: "12px",
                  color: "#fff",
                  backgroundColor: "green",
                  minHeight: "48px",
                },
              },
              cells: {
                style: {
                  padding: "8px 12px",
                },
              },
              headCells: {
                style: {
                  padding: "8px 12px",
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
