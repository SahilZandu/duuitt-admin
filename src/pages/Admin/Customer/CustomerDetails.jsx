import { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import apiRequest from "../../../lib/utils/apiInstance";
import Icon from "@mdi/react";
import { mdiTune } from "@mdi/js";

const CustomerDetails = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [modalData, setModalData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userID, setUserID] = useState(null);
  const [isColumnSelectorOpen, setIsColumnSelectorOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("all");
  const [selectedDataType, setSelectedDataType] = useState("customer_info");
  const [allCustomer, setAllCustomer] = useState([]);
  const [customerData, setCustomerData] = useState({});
  const [allOrders, setAllOrders] = useState([]);
  const [visibleColumns, setVisibleColumns] = useState({
    user: true,
    phone: true,
    profile_pic: true,
    payment_id: true,
    amount: true,
    status: true,
    date: true,
    paymentId: true,
    payment_amount: true,
    order_id: true,
    payment_method: true,
    rider_name: true,
    order_type: true,
    pickup_location: true,
    distance: true,
    drop_location: true,
    order_date: true,
    order_status: true,
    deliveryFee: true,
    platformFee: true,
    distanceFee: true,
    gst: true,
    riderName: true,
    riderPhone: true,
    action: true,
  });
  console.log("customerData");
  const fetchAllCustomers = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/customers?limit=1000");
      if (response.data && response.data?.data?.customers) {
        // Filter out customers with null, undefined, empty, or whitespace-only names
        const customers = (response.data.data.customers || []).filter(
          (customer) => customer.name && customer.name.trim() !== ""
        );

        setAllCustomer(customers);

        const customerDataMap = {};
        customers.forEach((customer) => {
          customerDataMap[customer._id] = customer;
        });

        setCustomerData(customerDataMap);
        setUsers(customers);
        setTotalRows(customers.length); // total after filtering
      }
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError("Failed to fetch customers data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllCustomers();
  }, []);

  useEffect(() => {
    if (Object.keys(customerData).length > 0) {
      fetchData();
    }
  }, [selectedCustomer, selectedDataType]);

  useEffect(() => {
    if (selectedDataType === "orders" && allOrders.length > 0) {
      const start = (page - 1) * perPage;
      const end = start + perPage;
      setUsers(allOrders.slice(start, end));
    }
  }, [page, perPage, allOrders, selectedDataType]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (selectedDataType === "customer_info") {
        if (selectedCustomer !== "all") {
          const customer = customerData[selectedCustomer];
          setUsers(customer ? [customer] : []);
          setTotalRows(customer ? 1 : 0);
        } else {
          const all = Object.values(customerData);
          setUsers(all);
          setTotalRows(all.length);
        }
        setLoading(false);
        return;
      }

      const payload = {
        type: "customer",
        order_type: "all",
        limit: 100000,
        page: 1,
      };

      if (selectedCustomer !== "all") {
        payload.customer_id = selectedCustomer;
      }
      if (selectedDataType === "orders" || selectedDataType === "payments") {
        if (selectedCustomer !== "all") {
          const response = await apiRequest("POST", "/orders/ofuser", payload);
          const orders = Array.isArray(response.data.data)
            ? response.data.data
            : response.data.data?.orders || [];

          if (selectedDataType === "orders") {
            setAllOrders(orders);
            setTotalRows(orders.length);
          } else if (selectedDataType === "payments") {
            // Use billing details since payment is null
            const payments = orders.map((order) => ({
              orderId: order._id,
              _id: order._id, // Use order ID for display since payment ID isn't available
              customerId: order.customer_id,
              // Use billing details from the order
              deliveryFee: order.billing_detail?.delivery_fee || 0,
              platformFee: order.billing_detail?.platform_fee || 0,
              distanceFee: order.billing_detail?.distance_fee || 0,
              gst: order.billing_detail?.gst_fee || 0,
              discount: order.billing_detail?.discount || 0,
              amount: order.total_amount || 0,
              status: order.status || "pending",
              paymentMode: order.payment_mode,
              created_at: order.createdAt,
              riderPhone: order.rider?.phone || "",
              riderName: order.rider?.name || "",
              pickup: order.sender_address?.address || "",
              drop: order.receiver_address?.address || "",
              orderStatus: order.status,
              orderType: order.order_type,
            }));
            setUsers(payments.slice((page - 1) * perPage, page * perPage));
            setTotalRows(payments.length);
          }
        } else {
          setAllOrders([]);
          setUsers([]);
          setTotalRows(0);
        }
      }
    } catch (err) {
      console.error(`Error fetching ${selectedDataType}:`, err);
      setError(`Failed to fetch ${selectedDataType.replace("_", " ")}.`);
      setUsers([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  // Update data when selections change

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handlePerRowsChange = (newPerPage, newPage) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };

  const handleCustomerChange = (e) => {
    setSelectedCustomer(e.target.value);
    setPage(1); // Reset to first page when changing customer
  };

  const handleDataTypeChange = (e) => {
    setSelectedDataType(e.target.value);
    setPage(1); // Reset to first page when changing data type
  };

  const renderStatus = (status) => {
    const statusClasses = {
      approved: "bg-green-500 text-white",
      pending: "bg-gray-500 text-white",
      "Fill Detail": "bg-red-500 text-white",
      completed: "bg-blue-500 text-white",
      cancelled: "bg-red-500 text-white",
      processing: "bg-yellow-500 text-white",
      paid: "bg-green-500 text-white",
      failed: "bg-red-500 text-white",
    };

    const formattedStatus = status
      ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
      : "Pending";

    return (
      <span
        className={`px-3 py-1 rounded-md text-sm font-medium cursor-pointer ${
          statusClasses[status?.toLowerCase()] || "bg-gray-300 text-black"
        }`}
      >
        {formattedStatus}
      </span>
    );
  };

  const openModal = (row, user, docType) => {
    setUserID(row._id);
    setModalData({ user, docType });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalData(null);
  };

  const onUpdate = (customerId, docType, updatedData) => {
    // Update local data
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user._id === customerId
          ? {
              ...user,
              [docType]: { ...user[docType], ...updatedData },
            }
          : user
      )
    );

    // Also update in our customer data store
    if (customerData[customerId]) {
      setCustomerData((prev) => ({
        ...prev,
        [customerId]: {
          ...prev[customerId],
          [docType]: { ...prev[customerId][docType], ...updatedData },
        },
      }));
    }
  };

  const toggleColumnSelector = () => {
    setIsColumnSelectorOpen(!isColumnSelectorOpen);
  };

  const toggleColumnVisibility = (columnId) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnId]: !prev[columnId],
    }));
  };

  // Define columns based on data type
  const customerInfoColumns = [
    {
      id: "user",
      name: "User",
      selector: (row) => row.name,
      sortable: true,
      width: "180px",
    },
    {
      id: "phone",
      name: "Phone",
      selector: (row) => row.phone,
      width: "150px",
    },
    {
      id: "profile_pic",
      name: "Profile Photo",
      cell: (row) => {
        const hasImage = row.profile_pic && row.profile_pic.trim() !== "";
        const imageUrl = hasImage
          ? `https://duuitt.hashsoft.io/${row.profile_pic}`
          : "https://via.placeholder.com/40x40?text=User";

        return (
          <div className="flex items-center gap-2">
            <div
              className="cursor-pointer"
              onClick={() => openModal(row, row, "profile")}
            >
              <img
                src={imageUrl}
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover"
                crossOrigin="anonymous"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/40x40?text=User";
                }}
              />
            </div>
          </div>
        );
      },
      width: "130px",
      center: true,
    },
  ];

  const paymentColumns = [
    {
      id: "paymentId",
      name: "Order ID",
      cell: (row) => (
        <div className="tooltip-container">
          <span className="tooltip-text">
            {row._id?.slice(0, 10) || "N/A"}
            {row._id?.length > 10 ? "..." : ""}
          </span>
          <span className="tooltip-content">{row._id || "N/A"}</span>
        </div>
      ),
      sortable: true,
      width: "180px",
    },
    {
      id: "riderName",
      name: "Rider",
      cell: (row) => (
        <div>
          <div className="font-medium">{row.riderName || "N/A"}</div>
          <div className="text-sm text-gray-500">{row.riderPhone || "-"}</div>
        </div>
      ),
      width: "200px",
    },
    {
      id: "payment_amount",
      name: "Amount",
      selector: (row) => `₹${row.amount?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "150px",
    },
    {
      id: "deliveryFee",
      name: "Delivery Fee",
      selector: (row) => `₹${row.deliveryFee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "150px",
    },
    {
      id: "distanceFee",
      name: "Distance Fee",
      selector: (row) => `₹${row.distanceFee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "150px",
    },
    {
      id: "platformFee",
      name: "Platform Fee",
      selector: (row) => `₹${row.platformFee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "150px",
    },
    {
      id: "gst",
      name: "GST",
      selector: (row) => `₹${row.gst?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "150px",
    },
    {
      id: "status",
      name: "Status",
      cell: (row) => renderStatus(row.status || "pending"),
      sortable: true,
      width: "150px",
      center: true,
    },
    {
      id: "paymentMode",
      name: "Payment Method",
      selector: (row) =>
        row.paymentMode
          ? row.paymentMode.charAt(0).toUpperCase() + row.paymentMode.slice(1)
          : "N/A",
      width: "150px",
    },
    {
      id: "date",
      name: "Date",
      selector: (row) =>
        new Date(row.created_at || row.date).toLocaleDateString(),
      sortable: true,
      width: "150px",
    },
  ];

  const orderColumns = [
    {
      id: "order_id",
      name: "Order ID",
      cell: (row) => (
        <div className="tooltip-container">
          <span className="tooltip-text">
            {row._id?.slice(0, 10) || "N/A"}
            {row._id?.length > 10 ? "..." : ""}
          </span>
          <span className="tooltip-content">{row._id || "N/A"}</span>
        </div>
      ),
      sortable: true,
      width: "180px",
    },
    {
      id: "rider_name",
      name: "Rider",
      cell: (row) => {
        return (
          <div>
            <div className="font-medium">{row?.rider?.name || "N/A"}</div>
            <div className="text-sm text-gray-500">
              {row?.rider?.phone || "-"}
            </div>
          </div>
        );
      },
      width: "220px",
      sortable: true,
    },
    {
      id: "order_type",
      name: "Order Type",
      selector: (row) =>
        row.order_type
          ? row.order_type.charAt(0).toUpperCase() + row.order_type.slice(1)
          : "N/A",
      width: "200px",
    },
    {
      id: "pickup_location",
      name: "Pickup",
      width: "200px",
      cell: (row) => (
        <div className="tooltip-container">
          <span className="tooltip-text">
            {row.sender_address?.address?.slice(0, 25) || "N/A"}
            {row.sender_address?.address?.length > 25 ? "..." : ""}
          </span>
          <span className="tooltip-content">
            {row.sender_address?.address || "N/A"}
          </span>
        </div>
      ),
    },
    {
      id: "drop_location",
      name: "Drop Location",
      width: "200px",
      cell: (row) => (
        <div className="tooltip-container">
          <span className="tooltip-text">
            {row.receiver_address?.address?.slice(0, 25) || "N/A"}
            {row.receiver_address?.address?.length > 25 ? "..." : ""}
          </span>
          <span className="tooltip-content">
            {row.sender_address?.address || "N/A"}
          </span>
        </div>
      ),
    },
    {
      id: "distance",
      name: "Distance",
      selector: (row) => `${row.distance?.toFixed(2)} km`,
      width: "150px",
    },
    {
      id: "amount",
      name: "Amount",
      selector: (row) =>
        row.amount ?? `₹${row.total_amount?.toFixed(2) || "0.00"}`,
      width: "150px",
    },
    {
      id: "payment_method",
      name: "Payment Method",
      selector: (row) =>
        row.order_type
          ? row.payment_mode.charAt(0).toUpperCase() + row.payment_mode.slice(1)
          : "N/A",
      width: "200px",
    },
    {
      id: "order_date",
      name: "Date",
      selector: (row) =>
        new Date(row.createdAt || row.createdAt).toLocaleDateString(),
      sortable: true,
      width: "150px",
    },
    {
      id: "order_status",
      name: "Status",
      cell: (row) => renderStatus(row.status || "pending"),
      sortable: true,
      width: "150px",
      center: true,
    },
  ];

  // Get appropriate columns based on selected data type
  const getColumns = () => {
    switch (selectedDataType) {
      case "customer_info":
        return customerInfoColumns;
      case "payments":
        return paymentColumns;
      case "orders":
        return orderColumns;
      default:
        return customerInfoColumns;
    }
  };

  // Filter columns based on visibility settings
  const columns = getColumns().filter((column) => visibleColumns[column.id]);

  // Get appropriate title based on selected data type
  const getTitle = () => {
    switch (selectedDataType) {
      case "customer_info":
        return "Customer Information";
      case "payments":
        return "Customer Payments";
      case "orders":
        return "Customer Orders";
      default:
        return "Customer Information";
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">{getTitle()}</h1>
      <div className="bg-white shadow-md rounded-lg p-4">
        {/* Filter Controls - customer selection first */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Customer
            </label>
            <select
              value={selectedCustomer}
              onChange={handleCustomerChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Customer</option>
              {allCustomer.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.name} ({customer.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Type
            </label>
            <select
              value={selectedDataType}
              onChange={handleDataTypeChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="customer_info">Customer Information</option>
              {selectedCustomer !== "all" && (
                <>
                  <option value="payments">Payments</option>
                  <option value="orders">Orders</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="flex justify-end mb-4 relative">
          <button
            onClick={toggleColumnSelector}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            <Icon path={mdiTune} size={0.8} className="mr-2" />
            Hide/Show Columns
          </button>

          {isColumnSelectorOpen && (
            <div className="absolute top-12 right-0 z-10 bg-white shadow-lg rounded-md p-4 border border-gray-200 w-64">
              <h3 className="font-medium text-lg mb-2 border-b pb-2">
                Toggle Columns
              </h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {getColumns().map((column) => (
                  <label
                    key={column.id}
                    className="flex items-center cursor-pointer p-2 hover:bg-gray-50 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns[column.id]}
                      onChange={() => toggleColumnVisibility(column.id)}
                      className="form-checkbox h-5 w-5 text-green-600 mr-2"
                    />
                    <span>{column.name}</span>
                  </label>
                ))}
              </div>
              <div className="mt-4 pt-2 border-t flex gap-2">
                <button
                  className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm"
                  onClick={() =>
                    setVisibleColumns((prev) => {
                      const newState = { ...prev };
                      getColumns().forEach((col) => (newState[col.id] = true));
                      return newState;
                    })
                  }
                >
                  Show All
                </button>
                <button
                  className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm"
                  onClick={() =>
                    setVisibleColumns((prev) => {
                      const newState = { ...prev };
                      getColumns().forEach((col) => (newState[col.id] = false));
                      return newState;
                    })
                  }
                >
                  Hide All
                </button>
                <button
                  className="ml-auto px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  onClick={toggleColumnSelector}
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <DataTable
          columns={columns}
          data={users}
          pagination
          progressPending={loading}
          paginationTotalRows={totalRows}
          paginationPerPage={perPage}
          paginationServer={true}
          paginationServerOptions={{
            persistSelectedOnPageChange: true,
          }}
          onChangePage={handlePageChange}
          onChangeRowsPerPage={handlePerRowsChange}
          noDataComponent={
            <div className="py-4 text-gray-600">No data found</div>
          }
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
                fontSize: 16,
                color: "#fff",
                backgroundColor: "#16a34a",
              },
            },
            cells: {
              style: {
                textAlign: "center",
              },
            },
          }}
        />
      </div>
    </div>
  );
};

export default CustomerDetails;
