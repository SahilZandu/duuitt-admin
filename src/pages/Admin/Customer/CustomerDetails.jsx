import { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import apiRequest from "../../../lib/utils/apiInstance";
import Icon from "@mdi/react";
import { mdiTune } from "@mdi/js";
import StatCard from "../../../components/StateCard/StatCard";
import { Clock, ShieldCheck, UserCheck, UserMinus, Users } from "lucide-react";
import Select from "react-select";
import formatDate from "../../../helpers/formatDate";

const CustomerDetails = () => {
  const [users, setUsers] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [allFetchedCustomers, setAllFetchedCustomers] = useState([]);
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

  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [customerStats, setCustomerStats] = useState({
    total: 0,
    active: 0,
    verified: 0,
    unverified: 0,
    deleted: 0,
    is_online: 0,
  });
  const [visibleColumns, setVisibleColumns] = useState({
    user: true,
    phone: true,
    profile_pic: true,
    order_id: true,
    rider_name: true,
    order_type: true,
    pickup_location: true,
    distance: true,
    drop_location: true,
    order_date: true,
    order_status: true,
    amount: true,
    deliveryFee: true,
    platformFee: true,
    distanceFee: true,
    gst: true,
    payment_method: true,
    action: true,
    email: true,
    gender: true,
    d_o_b: true,
    rating_to_rider: true,
    feedback: true,
  });

  const calculateCustomerStats = (customers) => {
    const stats = {
      total: customers.length,
      active: 0,
      verified: 0,
      unverified: 0,
      deleted: 0,
      is_online: 0,
    };

    customers.forEach((customer) => {
      if (customer.isDeleted) {
        stats.deleted++;
      } else if (customer.isVerified) {
        stats.active++;
        stats.verified++;
        // You can adjust the online logic based on your customer data structure
        if (customer.is_online || customer.status === "active") {
          stats.is_online++;
        }
      } else {
        stats.unverified++;
      }
    });

    return stats;
  };

  const applyFilter = (filter, customers) => {
    if (typeof filter === "object" && filter.type === "rating") {
      return customers.filter((customer) => {
        const rating = parseFloat(customer.average_rating) || 0;
        return rating >= filter.min && rating <= filter.max;
      });
    }

    switch (filter) {
      case "verified":
        return customers.filter(
          (customer) => customer.is_profile_completed || customer.is_verified
        );
      case "unverified":
        return customers.filter(
          (customer) => !customer.is_profile_completed && !customer.is_verified
        );
      case "deleted":
        return customers.filter((customer) => customer.is_deleted);
      case "online":
        return customers.filter(
          (customer) =>
            customer.is_online ||
            customer.status === "active" ||
            (customer.is_online &&
              (customer.is_profile_completed || customer.is_verified))
        );
      case "active":
        return customers.filter(
          (customer) =>
            !customer.is_deleted &&
            (customer.is_profile_completed || customer.is_verified)
        );
      default:
        return customers;
    }
  };

  const fetchAllCustomers = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/customers?limit=1000");
      if (response.data && response.data?.data?.customers) {
        // Filter out customers with null, undefined, empty, or whitespace-only names
        const customers = (response.data.data.customers || []).filter(
          (customer) => customer.name && customer.name.trim() !== ""
        );

        setAllFetchedCustomers(customers);
        setAllCustomer(applyFilter(selectedFilter, customers));

        const customerDataMap = {};
        customers.forEach((customer) => {
          customerDataMap[customer._id] = customer;
        });

        const stats = calculateCustomerStats(customers);
        setCustomerStats(stats);
        setCustomerData(customerDataMap);
        setUsers(applyFilter(selectedFilter, customers));
        setTotalRows(response.data.data.total || customers.length);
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
  const handleSearch = (searchValue) => {
    setSearchTerm(searchValue);

    if (!searchValue.trim()) {
      setFilteredUsers(users);
      return;
    }

    const searchLower = searchValue.toLowerCase();

    const filtered = users.filter((user) => {
      if (selectedDataType === "customer_info") {
        return (
          user.name?.toLowerCase().includes(searchLower) ||
          user.phone?.toString().toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower)
        );
      } else if (selectedDataType === "orders") {
        return (
          user._id?.toLowerCase().includes(searchLower) ||
          user.rider?.name?.toLowerCase().includes(searchLower) ||
          user.rider?.phone?.toString().toLowerCase().includes(searchLower) ||
          user.order_type?.toLowerCase().includes(searchLower) ||
          user.sender_address?.address?.toLowerCase().includes(searchLower) ||
          user.receiver_address?.address?.toLowerCase().includes(searchLower) ||
          user.status?.toLowerCase().includes(searchLower) ||
          user.payment_mode?.toLowerCase().includes(searchLower)
        );
      }

      return false;
    });

    setFilteredUsers(filtered);
  };

  // Update filtered users when users data changes
  useEffect(() => {
    if (searchTerm.trim()) {
      handleSearch(searchTerm);
    } else {
      setFilteredUsers(users);
    }
  }, [users, selectedDataType]);

  useEffect(() => {
    if (Object.keys(customerData).length > 0) {
      fetchData();
    }
  }, [selectedCustomer, selectedDataType]);

  useEffect(() => {
    if (allFetchedCustomers.length > 0) {
      const filtered = applyFilter(selectedFilter, allFetchedCustomers);
      setAllCustomer(filtered); // for customer dropdown
      setUsers(filtered); // for table data
      setSelectedCustomer("all"); // reset selected customer
    }
  }, [selectedFilter]);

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

      if (selectedDataType === "orders") {
        if (selectedCustomer !== "all") {
          const response = await apiRequest("POST", "/orders/ofuser", payload);
          const orders = Array.isArray(response.data.data)
            ? response.data.data
            : response.data.data?.orders || [];

          setAllOrders(orders);
          setTotalRows(orders.length);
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

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handlePerRowsChange = (newPerPage, newPage) => {
    setPerPage(newPerPage);
    setPage(newPage);
  };

  const handleCustomerChange = (value) => {
    setSelectedCustomer(value);
    setPage(1); // Reset to first page when changing customer
    if (
      value === "all" &&
      (selectedDataType === "orders" || selectedDataType === "payments")
    ) {
      setSelectedDataType("customer_info");
    }
  };
  // const handleDataTypeChange = (e) => {
  //   const newValue = e.target.value;

  //   // If rider is "all" and user selects "orders" or "payments", reset to "rider_documents"
  //   if (
  //     selectedRider === "all" &&
  //     (newValue === "orders" || newValue === "payments")
  //   ) {
  //     setSelectedDataType("customer_info");
  //   } else {
  //     setSelectedDataType(newValue);
  //   }

  //   setPage(1); // Reset to first page
  // };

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

  const customerOptions = [
    { value: "all", label: "All Customers" },
    ...allCustomer.map((rider) => ({
      value: rider._id,
      label: `${rider.name} (${rider.phone})`,
    })),
  ];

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
      name: "Users",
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
      id: "email",
      name: "Email",
      selector: (row) => row.email,
      width: "150px",
    },
    {
      id: "profile_pic",
      name: "Profile Photo",
      cell: (row) => (
        <div className="flex items-center gap-2">
          {row.profile_pic ? (
            <div
              className="cursor-pointer"
              onClick={() => openModal(row, row, "profile")}
            >
              <img
                src={`https://duuitt.hashsoftware.com//${row.profile_pic}`}
                alt="Profile"
                className="w-10 h-10 rounded-full"
                crossOrigin="anonymous"
              />
            </div>
          ) : (
            <span className="text-gray-500">N/A</span>
          )}
        </div>
      ),
      width: "130px",
      center: true,
    },
    {
      id: "gender",
      name: "Gender",
      selector: (row) =>
        row.gender
          ? row.gender.charAt(0).toUpperCase() + row.gender.slice(1)
          : "N/A",
      width: "150px",
    },
    {
      id: "d_o_b",
      name: "Date of Birth",
      selector: (row) =>
        row.date_of_birth ? formatDate(row.date_of_birth) : "N/A",
      width: "150px",
    },
  ];

  // Enhanced order columns with payment information merged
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
      id: "order_status",
      name: "Status",
      cell: (row) => renderStatus(row.status || "pending"),
      sortable: true,
      width: "150px",
      center: true,
    },
    {
      id: "rider_name",
      name: "Rider",
      cell: (row) => {
        const rider = Array.isArray(row?.rider) ? row.rider[0] : null;

        return (
          <div>
            <div className="font-medium">{rider?.name || "N/A"}</div>
            <div className="text-sm text-gray-500">{rider?.phone || "-"}</div>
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
      width: "150px",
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
      id: "rating_to_rider",
      name: "Rating ",
      cell: (row) => {
        const rating = parseInt(row.rating_to_rider) || 0;
        const fullStars = Math.min(rating, 5); // Ensure max 5
        const emptyStars = 5 - fullStars;

        const stars = [];

        for (let i = 0; i < fullStars; i++) {
          stars.push(
            <svg
              key={`full-${i}`}
              className="w-5 h-5 text-yellow-400 fill-current"
              viewBox="0 0 20 20"
            >
              <path d="M10 15l-5.878 3.09L5.64 12.18.763 7.91l6.386-.927L10 1l2.851 5.983 6.386.927-4.877 4.27 1.518 5.91z" />
            </svg>
          );
        }

        for (let i = 0; i < emptyStars; i++) {
          stars.push(
            <svg
              key={`empty-${i}`}
              className="w-5 h-5 text-gray-300"
              viewBox="0 0 20 20"
            >
              <path d="M10 15l-5.878 3.09L5.64 12.18.763 7.91l6.386-.927L10 1l2.851 5.983 6.386.927-4.877 4.27 1.518 5.91z" />
            </svg>
          );
        }

        return <div className="flex">{stars}</div>;
      },
      width: "160px",
    },
    {
      id: "feedback",
      name: "Given Feedback",
      width: "200px",
      cell: (row) => (
        <div className="tooltip-container">
          <span className="tooltip-text">
            {row.rider_feedback?.slice(0, 25) || "N/A"}
            {row.rider_feedback?.length > 25 ? "..." : ""}
          </span>
          <span className="tooltip-content">{row.rider_feedback || "N/A"}</span>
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
            {row.receiver_address?.address || "N/A"}
          </span>
        </div>
      ),
    },
    {
      id: "distance",
      name: "Distance",
      selector: (row) => `${row.distance?.toFixed(2)} km`,
      width: "120px",
    },
    {
      id: "amount",
      name: "Total Amount",
      selector: (row) => `₹${row.total_amount?.toFixed(2) || "0.00"}`,
      width: "150px",
      sortable: true,
    },
    {
      id: "deliveryFee",
      name: "Delivery Fee",
      selector: (row) =>
        `₹${row.billing_detail?.delivery_fee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "140px",
    },
    {
      id: "distanceFee",
      name: "Distance Fee",
      selector: (row) => {
        const fee = parseFloat(row.billing_detail?.distance_fee);
        return `₹${isNaN(fee) ? "0.00" : fee.toFixed(2)}`;
      },
      sortable: true,
      width: "140px",
    },

    {
      id: "platformFee",
      name: "Platform Fee",
      selector: (row) =>
        `₹${row.billing_detail?.platform_fee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "140px",
    },
    {
      id: "gst",
      name: "GST",
      selector: (row) =>
        `₹${row.billing_detail?.gst_fee?.toFixed(2) || "0.00"}`,
      sortable: true,
      width: "120px",
    },
    {
      id: "payment_method",
      name: "Payment Method",
      selector: (row) =>
        row.payment_mode
          ? row.payment_mode.charAt(0).toUpperCase() + row.payment_mode.slice(1)
          : "N/A",
      width: "150px",
    },
    {
      id: "order_date",
      name: "Date",
      selector: (row) =>
        new Date(row.createdAt || row.createdAt).toLocaleDateString(),
      sortable: true,
      width: "150px",
    },
  ];

  // Get appropriate columns based on selected data type
  const getColumns = () => {
    switch (selectedDataType) {
      case "customer_info":
        return customerInfoColumns;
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
      case "orders":
        return "Customer Orders & Payments";
      default:
        return "Customer Information";
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">{getTitle()}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-5">
        <StatCard
          label="All Customers"
          icon={<Users />}
          value={customerStats?.total}
          color="blue"
        />
        {/* <StatCard label="Verified Customers" icon={<ShieldCheck />} value={customerStats?.verified} color="blue" />
        <StatCard className="bg-gray-300" label="Pending Customers" icon={<Clock />} value={customerStats?.unverified} color="brown" /> */}
        <StatCard
          label="Deleted Customers"
          icon={<UserMinus />}
          value={customerStats?.deleted}
          color="red"
        />
      </div>
      <div className="bg-white shadow-md rounded-lg p-4">
        {/* Filter Controls - customer selection first */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Customer
            </label>
            <Select
              options={customerOptions}
              value={customerOptions.find(
                (opt) => opt.value === selectedCustomer
              )}
              onChange={(selectedOption) =>
                handleCustomerChange(selectedOption.value)
              }
              className="text-sm"
              classNamePrefix="react-select"
              styles={{
                control: (base) => ({
                  ...base,
                  borderColor: "#D1D5DB",
                  boxShadow: "none",
                  "&:hover": { borderColor: "#10B981" }, // green-500
                }),
                menu: (base) => ({
                  ...base,
                  zIndex: 9999, // fix overlapping issue
                }),
              }}
              isSearchable
            />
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
                <option value="orders">Orders & Payments</option>
              )}
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <input
                type="text"
                placeholder={`Search ${
                  selectedDataType === "customer_info" ? "customers" : "orders"
                }...`}
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              {searchTerm && (
                <button
                  onClick={() => handleSearch("")}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg
                    className="h-5 w-5 text-gray-400 hover:text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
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
          data={searchTerm.trim() ? filteredUsers : users}
          pagination
          progressPending={loading}
          paginationTotalRows={
            searchTerm.trim() ? filteredUsers.length : totalRows
          }
          paginationPerPage={perPage}
          paginationServer={!searchTerm.trim()}
          paginationServerOptions={{
            persistSelectedOnPageChange: true,
          }}
          onChangePage={searchTerm.trim() ? undefined : handlePageChange}
          onChangeRowsPerPage={
            searchTerm.trim() ? undefined : handlePerRowsChange
          }
          noDataComponent={
            <div className="py-4 text-gray-600">
              {searchTerm.trim()
                ? `No results found for "${searchTerm}"`
                : "No data found"}
            </div>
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
