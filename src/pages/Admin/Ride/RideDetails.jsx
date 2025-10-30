import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DataTable from "react-data-table-component";
import RideInfoModal from "../../../components/Modal/RideInfoModal";
import apiRequest from "../../../lib/utils/apiInstance";
import Icon from "@mdi/react";
import { mdiPencil, mdiTrashCan, mdiEyeOff, mdiTune } from "@mdi/js";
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
  TruckIcon,
  Trash2,
  Users,
  UserCheck,
  ShieldCheck,
  Clock,
  UserMinus,
} from "lucide-react";
import StatCard from "../../../components/StateCard/StatCard";
import Select from "react-select";
import BlockSuspendModal from "../../../components/Modal/BlockSuspendModal";
import { toast } from "react-toastify";

const RideDetails = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [allFetchedRiders, setAllFetchedRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [modalData, setModalData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [blockUserModalOpen, setBlockUserModalOpen] = useState(false);
  const [existingData, setExistingData] = useState([]);

  const [userID, setUserID] = useState(null);
  const [isColumnSelectorOpen, setIsColumnSelectorOpen] = useState(false);
  const [selectedRider, setSelectedRider] = useState("all");
  const [selectedDataType, setSelectedDataType] = useState("rider_documents");
  const [allRiders, setAllRiders] = useState([]);
  const [riderData, setRiderData] = useState({});
  const [allOrders, setAllOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);

  // Tab state management
  const [activeTab, setActiveTab] = useState("activeVerified");
  const [completeOrders, setCompleteOrders] = useState([]);
  const [pendingDeclinedOrders, setPendingDeclinedOrders] = useState([]);
  const [activeVerifiedRiders, setActiveVerifiedRiders] = useState([]);
  const [notCompleteRiders, setNotCompleteRiders] = useState([]);

  const [riderStats, setRiderStats] = useState({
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
    aadhar: true,
    vehicle_info: true,
    vehicle_license: true,
    vehicle_insurance: true,
    is_profile_completed: true,
    is_online: true,
    average_rating: true,
    pan: true,
    rc: true,
    pcc: true,
    bank_detail: true,
    payment_id: true,
    amount: true,
    status: true,
    date: true,
    paymentId: true,
    payment_amount: true,
    order_id: true,
    payment_method: true,
    Customer_name: true,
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
    customerName: true,
    customerPhone: true,
    feedback: true,
    rating_to_rider: true,
    reason: true,
    account_block_suspend: true,
    wallet_balance: true,
  });
  const calculateRiderStats = (riders) => {
    const stats = {
      total: riders.length,
      active: 0,
      verified: 0,
      unverified: 0,
      deleted: 0,
      is_online: 0,
    };

    riders.forEach((rider) => {
      if (rider.is_deleted) {
        stats.deleted++;
      } else if (rider.is_profile_completed) {
        stats.active++;
        stats.verified++;
        if (rider.status === "available" && stats.is_online) {
          stats.is_online++;
        }
      } else {
        stats.unverified++;
      }
    });

    return stats;
  };

  // Function to categorize riders into tabs based on verification status
  const categorizeRiders = (riders) => {
    const activeVerified = riders.filter(
      (rider) => rider.is_profile_completed && !rider.is_deleted
    );
    const notComplete = riders.filter(
      (rider) => !rider.is_profile_completed || rider.is_deleted
    );

    return { activeVerified, notComplete };
  };

  // Function to categorize orders into tabs
  const categorizeOrders = (orders) => {
    const complete = orders.filter(
      (order) => order.status === "completed" || order.status === "delivered"
    );
    const pendingDeclined = orders.filter(
      (order) =>
        order.status === "pending" ||
        order.status === "cancelled" ||
        order.status === "declined" ||
        order.status === "processing" ||
        order.status === "failed"
    );

    return { complete, pendingDeclined };
  };

  const applyFilter = (filter, riders) => {
    if (typeof filter === "object" && filter.type === "rating") {
      return riders.filter((rider) => {
        const rating = rider.average_rating || 0;
        return rating >= filter.min && rating <= filter.max;
      });
    }

    switch (filter) {
      case "verified":
        return riders.filter((rider) => rider.is_profile_completed);
      case "unverified":
        return riders.filter((rider) => !rider.is_profile_completed);
      case "deleted":
        return riders.filter((rider) => rider.is_deleted);
      case "online":
        return riders.filter(
          (rider) =>
            rider.status === "available" ||
            (rider.is_online && rider.is_profile_completed)
        );
      default:
        return riders;
    }
  };

  const fetchAllRiders = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/riders?limit=1000");
      if (response.data && response.data.data) {
        const riders = response.data.data.riders || [];
        setAllFetchedRiders(riders);
        setAllRiders(applyFilter(selectedFilter, riders));

        // Categorize riders for tabs
        const { activeVerified, notComplete } = categorizeRiders(riders);
        setActiveVerifiedRiders(activeVerified);
        setNotCompleteRiders(notComplete);

        const riderDataMap = {};
        riders.forEach((rider) => {
          riderDataMap[rider._id] = rider;
        });
        const stats = calculateRiderStats(riders);
        setRiderStats(stats);
        setRiderData(riderDataMap);

        // Set initial data based on active tab (only for rider documents)
        if (selectedDataType === "rider_documents") {
          if (activeTab === "activeVerified") {
            setUsers(activeVerified);
            setTotalRows(activeVerified.length);
          } else {
            setUsers(notComplete);
            setTotalRows(notComplete.length);
          }
        } else {
          // For other data types, use all riders
          setUsers(riders);
          setTotalRows(riders.length);
        }
      }
    } catch (err) {
      setError("Failed to fetch riders data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRiders();
  }, []);
  const handleSearch = (searchValue) => {
    setSearchTerm(searchValue);

    if (!searchValue.trim()) {
      setFilteredUsers(users);
      return;
    }

    const searchLower = searchValue.toLowerCase();

    const filtered = users.filter((user) => {
      if (selectedDataType === "rider_documents") {
        return (
          user._id?.toLowerCase().includes(searchLower) ||
          user.name?.toLowerCase().includes(searchLower) ||
          user.phone?.toString().toLowerCase().includes(searchLower)
        );
      }

      if (selectedDataType === "orders") {
        return (
          user._id?.toLowerCase().includes(searchLower) ||
          user.customerName?.toLowerCase().includes(searchLower) ||
          user.customerPhone?.toString().toLowerCase().includes(searchLower) ||
          user.orderType?.toLowerCase().includes(searchLower) ||
          user.pickup?.toLowerCase().includes(searchLower) ||
          user.drop?.toLowerCase().includes(searchLower) ||
          user.orderStatus?.toLowerCase().includes(searchLower) ||
          user.paymentMode?.toLowerCase().includes(searchLower)
        );
      }

      return false;
    });

    setFilteredUsers(filtered);
  };

  useEffect(() => {
    if (searchTerm.trim()) {
      handleSearch(searchTerm);
    } else {
      setFilteredUsers(users);
    }
  }, [users, selectedDataType]);

  useEffect(() => {
    if (Object.keys(riderData).length > 0) {
      fetchData();
    }
  }, [selectedRider, selectedDataType]);
  useEffect(() => {
    if (allFetchedRiders.length > 0) {
      const filtered = applyFilter(selectedFilter, allFetchedRiders);
      setAllRiders(filtered); // for rider dropdown

      // Categorize filtered riders for tabs
      const { activeVerified, notComplete } = categorizeRiders(filtered);
      setActiveVerifiedRiders(activeVerified);
      setNotCompleteRiders(notComplete);

      // Set data based on active tab (only for rider documents)
      if (selectedDataType === "rider_documents") {
        if (activeTab === "activeVerified") {
          setUsers(activeVerified);
          setTotalRows(activeVerified.length);
        } else {
          setUsers(notComplete);
          setTotalRows(notComplete.length);
        }
      } else {
        // For other data types, use all filtered riders
        setUsers(filtered);
        setTotalRows(filtered.length);
      }

      setSelectedRider("all"); // reset selected rider
    }
  }, [selectedFilter, activeTab, selectedDataType]);

  useEffect(() => {
    if (selectedDataType === "orders" && allOrders.length > 0) {
      const { complete, pendingDeclined } = categorizeOrders(allOrders);
      setCompleteOrders(complete);
      setPendingDeclinedOrders(pendingDeclined);

      // Set data based on active tab
      if (activeTab === "complete") {
        setUsers(complete);
        setTotalRows(complete.length);
      } else {
        setUsers(pendingDeclined);
        setTotalRows(pendingDeclined.length);
      }
    }
  }, [page, perPage, allOrders, selectedDataType, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (
        // selectedDataType === "rider_info" ||
        selectedDataType === "rider_documents"
      ) {
        if (selectedRider !== "all") {
          const rider = riderData[selectedRider];
          setUsers(rider ? [rider] : []);
          setTotalRows(rider ? 1 : 0);
        } else {
          const all = Object.values(riderData);
          setUsers(all);
          setTotalRows(all.length);
        }
        setLoading(false);
        return;
      }

      const payload = {
        type: "rider",
        order_type: "all",
        limit: 100000,
        page: 1,
      };

      if (selectedRider !== "all") {
        payload.rider_id = selectedRider;
      }
      if (selectedDataType === "orders" || selectedDataType === "payments") {
        if (selectedRider !== "all") {
          const response = await apiRequest("POST", "/orders/ofuser", payload);
          const orders = Array.isArray(response.data.data)
            ? response.data.data
            : response.data.data?.orders || [];

          if (selectedDataType === "orders") {
            setAllOrders(orders);
            const { complete, pendingDeclined } = categorizeOrders(orders);
            setCompleteOrders(complete);
            setPendingDeclinedOrders(pendingDeclined);

            // Set initial data based on active tab
            if (activeTab === "complete") {
              setUsers(complete);
              setTotalRows(complete.length);
            } else {
              setUsers(pendingDeclined);
              setTotalRows(pendingDeclined.length);
            }
          } else if (selectedDataType === "payments") {
            // Use billing details since payment is null
            const payments = orders.map((order) => ({
              orderId: order._id,
              _id: order._id, // Use order ID for display since payment ID isn't available
              riderId: order.rider_id,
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
              customerPhone: order.customer?.phone || "",
              customerName: order.customer?.name || "",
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

  const handleRiderChange = (value) => {
    setSelectedRider(value);
    setPage(1); // Reset to first page when changing rider

    // Reset to appropriate tab when changing rider selection
    if (selectedDataType === "rider_documents") {
      setActiveTab("activeVerified"); // Default to active verified tab
    }

    if (
      value === "all" &&
      (selectedDataType === "orders" || selectedDataType === "payments")
    ) {
      setSelectedDataType("rider_documents");
    }
  };

  const handleDataTypeChange = (e) => {
    const newValue = e.target.value;

    // If rider is "all" and user selects "orders" or "payments", reset to "rider_documents"
    if (
      selectedRider === "all" &&
      (newValue === "orders" || newValue === "payments")
    ) {
      setSelectedDataType("rider_documents");
    } else {
      setSelectedDataType(newValue);
    }

    // Reset active tab based on data type
    if (newValue === "orders") {
      setActiveTab("complete");
    } else if (newValue === "rider_documents") {
      setActiveTab("activeVerified");
    }

    setPage(1); // Reset to first page
  };

  // Handle tab switching
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1); // Reset to first page

    if (selectedDataType === "orders") {
      if (tab === "complete") {
        setUsers(completeOrders);
        setTotalRows(completeOrders.length);
      } else {
        setUsers(pendingDeclinedOrders);
        setTotalRows(pendingDeclinedOrders.length);
      }
    } else if (selectedDataType === "rider_documents") {
      if (tab === "activeVerified") {
        setUsers(activeVerifiedRiders);
        setTotalRows(activeVerifiedRiders.length);
      } else {
        setUsers(notCompleteRiders);
        setTotalRows(notCompleteRiders.length);
      }
    }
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

  const onUpdate = (riderId, docType, updatedData) => {
    // Update local data
    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user._id === riderId
          ? {
              ...user,
              [docType]: { ...user[docType], ...updatedData },
            }
          : user
      )
    );

    // Also update in our rider data store
    if (riderData[riderId]) {
      setRiderData((prev) => ({
        ...prev,
        [riderId]: {
          ...prev[riderId],
          [docType]: { ...prev[riderId][docType], ...updatedData },
        },
      }));
    }

    // Fetch latest data from server so tabs (Active & Verified / Not Complete)
    // reflect any changes that may impact verification state.
    fetchAllRiders();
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
  const riderInfoColumns = [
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
      cell: (row) => (
        <div className="flex items-center gap-2">
          {row.profile_pic ? (
            <div
              className="cursor-pointer"
              onClick={() => openModal(row, row, "profile")}
            >
              <img
                src={row.profile_pic}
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
      id: "average_rating",
      name: "Rating",
      cell: (row) => {
        const rating = parseInt(row.average_rating) || 0;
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
      id: "account_block_suspend",
      name: "Block / Suspend Status",
      cell: (row) => {
        const handleClick = () => {
          handleBlockVendor(row); // call the modal open function
        };

        if (row.is_blocked) {
          return (
            <span
              onClick={handleClick}
              className="text-red-500 font-semibold cursor-pointer"
            >
              Blocked
            </span>
          );
        } else if (row.is_suspended) {
          return (
            <span
              onClick={handleClick}
              className="text-yellow-500 font-semibold cursor-pointer"
            >
              Suspended
            </span>
          );
        } else {
          return (
            <span
              onClick={handleClick}
              className="text-green-500 font-semibold cursor-pointer"
            >
              Active
            </span>
          );
        }
      },
      width: "180px",
    },

    {
      id: "is_online",
      name: "Is Online",
      cell: (row) => {
        const handleClick = () => {
          handleBlockVendor(row); // call the modal open function
        };

        return (
          <span
            onClick={handleClick}
            className={`font-semibold cursor-pointer ${
              row.is_online ? "text-green-500" : "text-gray-500"
            }`}
          >
            {row.is_online ? "Online" : "Offline"}
          </span>
        );
      },
      width: "160px",
    },

    {
      id: "reason",
      name: "Reason",
      cell: (row) => {
        let reason = "-";
        if (row.is_blocked)
          reason = row?.blocked_reason || "No reason provided";
        else if (row.is_suspended)
          reason = row?.suspended_reason || "No reason provided";

        return reason.length > 15 ? (
          <span title={reason}>{reason.slice(0, 15)}...</span>
        ) : (
          <span>{reason}</span>
        );
      },
    },

    {
      id: "is_profile_completed",
      name: "Onboard Status",
      selector: (row) => {
        let label = "";
        let bgColor = "";
        let textColor = "";

        if (row.is_deleted) {
          label = "User Deleted";
          bgColor = "#e2e3e5";
          textColor = "#6c757d";
        } else if (row.is_profile_completed) {
          label = "Active";
          bgColor = "#d4edda";
          textColor = "#155724";
        } else {
          label = "Not Verified yet";
          bgColor = "#f8d7da";
          textColor = "#721c24";
        }

        return (
          <span
            style={{
              backgroundColor: bgColor,
              color: textColor,
              padding: "4px 8px",
              borderRadius: "4px",
              display: "inline-block",
              fontWeight: "bold",
            }}
          >
            {label}
          </span>
        );
      },
      width: "170px",
    },
    {
      id: "wallet_balance",
      name: "Wallet Balance",
      cell: (row) => {
        const handleWalletClick = () => {
          if (row.wallet) {
            navigate(`/riders/wallet/${row._id}`);
          }
        };

        return (
          <div className="flex items-center gap-2">
            {row.wallet && row.wallet.balance !== undefined ? (
              <span
                onClick={handleWalletClick}
                className="text-green-600 font-semibold cursor-pointer hover:text-green-800 transition-colors"
                title="Click to view wallet details"
              >
                ₹{row.wallet.balance.toFixed(2)}
              </span>
            ) : (
              <span className="text-gray-500 text-sm">N/A</span>
            )}
          </div>
        );
      },
      width: "150px",
      center: true,
    },
  ];
  const handleBlockVendor = (row) => {
    setUserID(row._id);
    setExistingData(row);
    setBlockUserModalOpen(true);
  };

  const documentColumns = [
    {
      id: "aadhar",
      name: "Aadhaar Status",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.aadhar && row.aadhar.status ? (
              <>
                <div>{renderStatus(row.aadhar.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() => openModal(row, row.aadhar, "aadhar")}
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },
    {
      id: "vehicle_info",
      name: "Vehicle Type",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.vehicle_info && row.vehicle_info.status ? (
              <>
                <div>{renderStatus(row.vehicle_info.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() =>
                    openModal(row, row.vehicle_info, "vehicle_info")
                  }
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },
    {
      id: "vehicle_license",
      name: "Driving License",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.vehicle_license && row.vehicle_license.status ? (
              <>
                <div>{renderStatus(row.vehicle_license.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() =>
                    openModal(row, row.vehicle_license, "vehicle_license")
                  }
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },
    {
      id: "vehicle_insurance",
      name: "Vehicle Insurance",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.vehicle_insurance && row.vehicle_insurance.status ? (
              <>
                <div>{renderStatus(row.vehicle_insurance.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() =>
                    openModal(row, row.vehicle_insurance, "vehicle_insurance")
                  }
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },
    {
      id: "pan",
      name: "PAN Card",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.pan && row.pan.status ? (
              <>
                <div>{renderStatus(row.pan.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() => openModal(row, row.pan, "pan")}
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },
    {
      id: "rc",
      name: "Registration",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.rc && row.rc.status ? (
              <>
                <div>{renderStatus(row.rc.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() => openModal(row, row.rc, "rc")}
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "180px",
      center: true,
    },

    {
      id: "bank_detail",
      name: "Bank Details",
      cell: (row) => {
        return (
          <div className="flex items-center gap-2">
            {row.bank_detail && row.bank_detail.status ? (
              <>
                <div>{renderStatus(row.bank_detail.status)}</div>
                <Icon
                  path={mdiPencil}
                  size={0.8}
                  className="text-blue-500 cursor-pointer hover:text-blue-700 transition-colors"
                  onClick={() => openModal(row, row.bank_detail, "bank_detail")}
                />
              </>
            ) : (
              <span className="text-gray-500 text-sm">Not Uploaded</span>
            )}
          </div>
        );
      },
      width: "150px",
      center: true,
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
      id: "Customer_name",
      name: "Customer",
      cell: (row) => {
        return (
          <div>
            <div className="font-medium">{row?.customer?.name || "N/A"}</div>
            <div className="text-sm text-gray-500">
              {row?.customer?.phone || "-"}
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
      selector: (row) => {
        const dist = parseFloat(row.distance);
        return isNaN(dist) ? "—" : `${dist.toFixed(2)} km`;
      },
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
      id: "order_status",
      name: "Status",
      cell: (row) => renderStatus(row.status || "pending"),
      sortable: true,
      width: "150px",
      center: true,
    },
  ];
  const riderOptions = [
    { value: "all", label: "All Riders" },
    ...allRiders.map((rider) => ({
      value: rider._id,
      label: `${rider.name} (${rider.phone})`,
    })),
  ];
  // Get appropriate columns based on selected data type
  const getColumns = () => {
    switch (selectedDataType) {
      // case "rider_info":
      //   return riderInfoColumns;
      case "rider_documents":
        return [...riderInfoColumns, ...documentColumns];
      // case "payments":
      //   return paymentColumns;
      case "orders":
        return orderColumns;
      default:
        return riderInfoColumns;
    }
  };

  // Filter columns based on visibility settings
  const columns = getColumns().filter((column) => visibleColumns[column.id]);

  // Get appropriate title based on selected data type
  const getTitle = () => {
    switch (selectedDataType) {
      // case "rider_info":
      //   return "Rider Information";
      case "rider_documents":
        return "Rider Information";
      // case "payments":
      //   return "Rider Payments";
      case "orders":
        return "Rider Orders";
      default:
        return "Rider Information";
    }
  };

  // Check if we should show tabs (for both rider documents and orders data types)
  const shouldShowTabs =
    (selectedDataType === "orders" &&
      (completeOrders.length > 0 || pendingDeclinedOrders.length > 0)) ||
    (selectedDataType === "rider_documents" &&
      (activeVerifiedRiders.length > 0 || notCompleteRiders.length > 0));

  return (
    <div className="p-3">
      <h1 className="text-3xl font-semibold mb-4 text-black">{getTitle()}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-5">
        <StatCard
          label="All Riders"
          icon={<Users />}
          value={riderStats.total}
          color="blue"
        />
        <StatCard
          label="Online Riders"
          icon={<UserCheck />}
          value={riderStats.active}
          color="green"
        />
        <StatCard
          label="Verified Riders"
          icon={<ShieldCheck />}
          value={riderStats.verified}
          color="blue"
        />
        <StatCard
          className="bg-gray-300"
          label="Unverified Riders"
          icon={<Clock />}
          value={riderStats.unverified}
          color="brown"
        />
        <StatCard
          label="Deleted Riders"
          icon={<UserMinus />}
          value={riderStats.deleted}
          color="red"
        />
      </div>

      {/* Tab Navigation - Show for both rider documents and orders */}
      {shouldShowTabs && (
        <div className="mb-6 bg-white rounded-lg shadow-sm border border-gray-200 p-1">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {selectedDataType === "orders" ? (
                <>
                  <button
                    onClick={() => handleTabChange("complete")}
                    className={`py-3 px-4 border-b-2 font-medium text-sm transition-all duration-300 rounded-t-lg ${
                      activeTab === "complete"
                        ? "border-green-500 text-green-600 bg-green-50"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                          activeTab === "complete"
                            ? "bg-green-500"
                            : "bg-gray-400"
                        }`}
                      ></div>
                      <span className="font-semibold">Complete Orders</span>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors duration-200 ${
                          activeTab === "complete"
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {completeOrders.length}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleTabChange("pending")}
                    className={`py-3 px-4 border-b-2 font-medium text-sm transition-all duration-300 rounded-t-lg ${
                      activeTab === "pending"
                        ? "border-orange-500 text-orange-600 bg-orange-50"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                          activeTab === "pending"
                            ? "bg-orange-500"
                            : "bg-gray-400"
                        }`}
                      ></div>
                      <span className="font-semibold">Pending & Declined</span>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors duration-200 ${
                          activeTab === "pending"
                            ? "bg-orange-200 text-orange-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {pendingDeclinedOrders.length}
                      </span>
                    </div>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleTabChange("activeVerified")}
                    className={`py-3 px-4 border-b-2 font-medium text-sm transition-all duration-300 rounded-t-lg ${
                      activeTab === "activeVerified"
                        ? "border-green-500 text-green-600 bg-green-50"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                          activeTab === "activeVerified"
                            ? "bg-green-500"
                            : "bg-gray-400"
                        }`}
                      ></div>
                      <span className="font-semibold">Active & Verified</span>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors duration-200 ${
                          activeTab === "activeVerified"
                            ? "bg-green-200 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {activeVerifiedRiders.length}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => handleTabChange("notComplete")}
                    className={`py-3 px-4 border-b-2 font-medium text-sm transition-all duration-300 rounded-t-lg ${
                      activeTab === "notComplete"
                        ? "border-red-500 text-red-600 bg-red-50"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                          activeTab === "notComplete"
                            ? "bg-red-500"
                            : "bg-gray-400"
                        }`}
                      ></div>
                      <span className="font-semibold">Not Complete</span>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full transition-colors duration-200 ${
                          activeTab === "notComplete"
                            ? "bg-red-200 text-red-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {notCompleteRiders.length}
                      </span>
                    </div>
                  </button>
                </>
              )}
            </nav>
          </div>
        </div>
      )}

      <div className="bg-white shadow-md rounded-lg p-4 pb-0">
        {/* Filter Controls - Rider selection first */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex flex-wrap gap-4 flex-auto">
            <div className="w-1/5">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Rider
              </label>
              <Select
                options={riderOptions}
                value={riderOptions.find((opt) => opt.value === selectedRider)}
                onChange={(selectedOption) =>
                  handleRiderChange(selectedOption.value)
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
            <div className="w-1/5">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Type
              </label>
              <select
                value={selectedDataType}
                onChange={handleDataTypeChange}
                className="w-full px-3 py-2 pr-9 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {/* <option value="rider_info">Rider Information</option> */}
                <option value="rider_documents">Rider Information</option>
                {selectedRider !== "all" && (
                  <>
                    {/* <option value="payments">Payments</option>          */}
                    <option value="orders">Orders & Payments</option>
                  </>
                )}
              </select>
            </div>
            <div class="flex">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by
                </label>
                <select
                  value={
                    typeof selectedFilter === "string"
                      ? selectedFilter
                      : "rating"
                  }
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "rating") {
                      setSelectedFilter({ type: "rating", min: 0, max: 5 }); // Default range
                    } else {
                      setSelectedFilter(value);
                    }
                  }}
                  className="px-4 py-2 pr-9 border rounded-md shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All</option>
                  <option value="online">Online</option>
                  <option value="verified">Verified</option>
                  <option value="unverified">Unverified</option>
                  <option value="rating">Rating</option>
                  <option value="deleted">Deleted</option>
                </select>
              </div>
              {typeof selectedFilter === "object" &&
                selectedFilter.type === "rating" && (
                  <div className="flex items-center gap-2 ml-4">
                    <div class="flex flex-col">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Min Rating
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="5"
                        value={selectedFilter.min}
                        onChange={(e) =>
                          setSelectedFilter((prev) => ({
                            ...prev,
                            min: parseFloat(e.target.value),
                          }))
                        }
                        className="px-4 py-2 border rounded-md shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 w-20"
                      />
                    </div>
                    <div class="flex flex-col">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Max Rating
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="5"
                        value={selectedFilter.max}
                        onChange={(e) =>
                          setSelectedFilter((prev) => ({
                            ...prev,
                            max: parseFloat(e.target.value),
                          }))
                        }
                        className="px-4 py-2 border rounded-md shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 w-20"
                      />
                    </div>
                  </div>
                )}
            </div>
          </div>
          <div className="flex justify-between items-center mb-4">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder={`Search ${
                    selectedDataType === "rider_documents" ? "riders" : "orders"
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
              <div className="absolute top-12 right-0 z-10 bg-white shadow-lg rounded-md p-4 border border-gray-200">
                <h3 className="font-medium text-base mb-2 border-b pb-2 font-semibold text-black">
                  Toggle Columns
                </h3>
                <div className="space-y-1 overflow-y-auto">
                  {getColumns().map((column) => (
                    <label
                      key={column.id}
                      className="flex items-center cursor-pointer p-1 hover:bg-gray-50 rounded text-base"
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
                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm whitespace-nowrap"
                    onClick={() =>
                      setVisibleColumns((prev) => {
                        const newState = { ...prev };
                        getColumns().forEach(
                          (col) => (newState[col.id] = true)
                        );
                        return newState;
                      })
                    }
                  >
                    Show All
                  </button>
                  <button
                    className="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm whitespace-nowrap"
                    onClick={() =>
                      setVisibleColumns((prev) => {
                        const newState = { ...prev };
                        getColumns().forEach(
                          (col) => (newState[col.id] = false)
                        );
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
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}

        <div
          className={`transition-all duration-300 ${
            shouldShowTabs ? "opacity-100" : "opacity-100"
          }`}
        >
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
              <div className="py-12 text-center">
                {searchTerm.trim() ? (
                  <div className="text-gray-600">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No results found
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      No results found for "{searchTerm}"
                    </p>
                  </div>
                ) : shouldShowTabs ? (
                  <div className="text-gray-600">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      {selectedDataType === "orders"
                        ? `No ${
                            activeTab === "complete"
                              ? "Complete"
                              : "Pending/Declined"
                          } Orders`
                        : `No ${
                            activeTab === "activeVerified"
                              ? "Active & Verified"
                              : "Not Complete"
                          } Riders`}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {selectedDataType === "orders"
                        ? activeTab === "complete"
                          ? "No completed orders found for this rider."
                          : "No pending or declined orders found for this rider."
                        : activeTab === "activeVerified"
                        ? "No active and verified riders found."
                        : "No incomplete riders found."}
                    </p>
                  </div>
                ) : (
                  <div className="text-gray-600">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">
                      No data found
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      No data available for the selected criteria.
                    </p>
                  </div>
                )}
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

      {/* Modal for Updating Document Details */}
      {isModalOpen && modalData && (
        <RideInfoModal
          isOpen={isModalOpen}
          onClose={closeModal}
          user={modalData.user}
          docType={modalData.docType}
          userID={userID}
          onUpdate={onUpdate}
        />
      )}

      {blockUserModalOpen && (
        <BlockSuspendModal
          isOpen={blockUserModalOpen}
          onClose={() => {
            setBlockUserModalOpen(false);
            fetchAllRiders();
          }}
          entityId={userID}
          entityType="rider"
          existingData={existingData}
        />
      )}
    </div>
  );
};

export default RideDetails;
