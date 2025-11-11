import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import MenuIcon from "../../lib/MenuIcon/MenuIcon";
import logo from "@/assets/Images/logo.png";
import { logOut } from "../../lib/utils/auth";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeMenu, setActiveMenu] = useState(null);
  const [showSettingsSubmenu, setShowSettingsSubmenu] = useState(false);
  const [user, setUser] = useState({
    name: "Admin",
    type: "Administrator",
    avatar:
      "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg",
    permissions: {},
  });

  // Map sidebar names to backend permission module keys
  const moduleMap = {
    Dashboard: ["Dashboard"],
    Customers: ["Customers"],
    Riders: ["Riders"],
    Vendors: ["Vendors"],
    Requests: ["Requests", "Vendors"],
    Restaurants: ["Restaurants List", "Vendors", "Requests", "Dish"],
    "Restaurants List": ["Restaurants List"],
    Dish: ["Dish"],
    Banners: ["Banners"],
    Coupons: ["Coupons"],
    "App FeedBacks": ["App FeedBacks"],
    "Distance Rates Card": ["Distance Rates Card"],
    "Fees & Orders Settings": ["Fees & Orders Settings"],
    // FIX: map Rider Reports and its submenu to the correct module
    "Rider Reports": ["Rider Reports"],
    "Overall Rider Report": ["Rider Reports"],
    "Send Mail Weekly": ["Rider Reports"],
    "Payment Reports": ["Restaurant Payable", "Restaurant Payment Settled"],
    "Restaurant Payable": ["Restaurant Payable"],
    "Restaurant Payment Settled": ["Restaurant Payment Settled"],
    "H3 Polygon": ["Polygon List", "View Polygon Map"],
    "Polygon List": ["Polygon List"],
    "View Polygon Map": ["View Polygon Map"],
    "Role Permission": ["Role Permission"],
    "Team Member": ["Team Member"],
    "Support Settings": ["Support Settings"],
  };

  // Logout function
  const handleLogout = () => {
    logOut(navigate);
    navigate("/");
  };

  const hasPermissionByModule = (moduleName) => {
    const perms = user?.permissions || {};
    return (
      perms[moduleName] &&
      Array.isArray(perms[moduleName]) &&
      perms[moduleName].length > 0
    );
  };

  const canSee = (item) => {
    if (user?.type === "super_admin") return true;
    const name = item?.name;
    if (!name) return false;
    const candidates = moduleMap[name] || [name];
    return candidates.some((m) => hasPermissionByModule(m));
  };

  // Fetch user data
  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    const userId = localStorage.getItem("user_id");

    if (!accessToken || !userId) {
      console.warn("No access token or user ID found, redirecting to login.");
      return navigate("/");
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `${
            import.meta.env.VITE_BACKEND_BASE_URL
          }admin/edit-admin-team-member/${userId}`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const fetchedUser = res.data?.data || res.data?.admin;

        if (fetchedUser) {
          setUser({
            name: fetchedUser.name || "Admin",
            type: fetchedUser.type || fetchedUser.role?.name || "Administrator",
            avatar:
              fetchedUser.avatar ||
              "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg",
            permissions:
              fetchedUser.role?.permissions || fetchedUser.permissions || {},
          });
        } else {
          console.warn(
            "User data not found in API response, keeping default user."
          );
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
        if (err.response?.status === 401) handleLogout();
      }
    };

    fetchUser();
  }, [navigate]);

  const [menus] = useState([
    { name: "Dashboard", slug: "/dashboard", icon: "home" },
    { name: "Customers", slug: "/customers", icon: "customers" },
    { name: "Riders", slug: "/riders", icon: "riders" },
    {
      name: "Restaurants",
      icon: "mdiFood",
      submenu: [
        { name: "Vendors", slug: "/vendors", icon: "vendor-list" },
        {
          name: "Requests",
          slug: "/vendor-requests/all",
          icon: "vendor-profile",
        },
        {
          name: "Restaurants List",
          slug: "/organization/list",
          icon: "mdiFood",
        },
        { name: "Dish", slug: "/dish/listing", icon: "dish_category" },
      ],
    },
    { name: "Banners", slug: "/banner/list", icon: "image" },
    { name: "Coupons", slug: "/offers/list", icon: "coupons" },
    { name: "App FeedBacks", slug: "/app-feedbacks", icon: "feedbacks" },
    {
      name: "Distance Rates Card",
      slug: "/food/delivery-rate",
      icon: "map-pin",
    },
    {
      name: "Fees & Orders Settings",
      slug: "/plateFormFeeSettings/rider-parcel-food",
      icon: "settings-cog",
    },
    {
      name: "Rider Reports",
      icon: "rider-bike",
      submenu: [
        {
          name: "Overall Rider Report",
          slug: "/riders/overall-report",
          icon: "rider-bike",
        },
        {
          name: "Send Mail Weekly",
          slug: "/riders/weekly-bill",
          icon: "rider-bike",
        },
      ],
    },
    {
      name: "Payment Reports",
      icon: "money-report",
      submenu: [
        {
          name: "Restaurant Payable",
          slug: "/payment-reports/restaurant-pending",
          icon: "restaurant-pending-paid",
        },
        {
          name: "Restaurant Payment Settled",
          slug: "/payment-reports/restaurant-settled",
          icon: "settled-report",
        },
      ],
    },
    {
      name: "H3 Polygon",
      icon: "h3-polygon",
      submenu: [
        { name: "Polygon List", slug: "/h3-polygon", icon: "h3-polygon" },
        {
          name: "View Polygon Map",
          slug: "/h3-polygon/view-all",
          icon: "view-h3-polygon-map",
        },
      ],
    },
    {
      name: "Orders",
      icon: "orders",
      submenu: [
        {
          name: "OverAll Orders",
          slug: "/orders/overall-orders",
          icon: "overall-orders",
        },
        {
          name: "4-Hour Auto Cancel",
          slug: "/orders/4hrs-auto-cancel",
          icon: "auto-cancel",
        },
        {
          name: "Not Delivered Orders",
          slug: "/orders/not-delivered-orders",
          icon: "not-delivered",
        },
        {
          name: "Google Map Logs",
          slug: "/orders/googlemap-logs-without-order",
          icon: "map-pin",
        },
      ],
    },
    {
      name: "Role Permission",
      slug: "/settings/role-permission",
      icon: "settings",
    },
    { name: "Team Member", slug: "/settings/team-member", icon: "customers" },
    { name: "Support Settings", slug: "/settings/profile", icon: "settings" },
  ]);

  const settingsSubmenu = [
    // { name: "Support Settings", slug: "/settings/profile", icon: "settings" },
  ];

  const toggleSubmenu = (index) => {
    setActiveMenu(activeMenu === index ? null : index);
  };

  const isSettingsActive = location.pathname.startsWith("/settings");

  useEffect(() => {
    if (isSettingsActive) setShowSettingsSubmenu(true);
  }, [isSettingsActive]);

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Top Section: Logo & User Info */}
      <div className="p-3 border-b border-gray-200">
        <div className="flex flex-col items-center">
          {/* Logo */}
          <img
            src={logo}
            alt="Logo"
            className="w-full max-w-[150px] rounded-[5px]"
          />

          {/* Admin Avatar + Info */}
          <div className="flex flex-col items-center mt-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden border">
              <img
                src={
                  user.avatar ||
                  "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg"
                }
                alt="User Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="mt-2 text-gray-800 font-semibold text-sm">
              {user.name || "Admin"}
            </span>
            <span className="text-xs text-gray-500">
              {user.type || "Administrator"}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Sidebar Menu */}
      <div className="flex-1 overflow-y-auto px-3 space-y-2 mt-4">
        <ul className="space-y-2">
          {menus.map((menu, index) => {
            if (menu.submenu) {
              const hasSubmenuPermission = menu.submenu.some((sub) =>
                canSee(sub)
              );
              if (!hasSubmenuPermission) return null;
            } else {
              if (!canSee(menu)) return null;
            }

            const isMenuActive = menu.submenu
              ? menu.submenu.some((sub) =>
                  location.pathname.startsWith(sub.slug)
                )
              : location.pathname === menu.slug;

            return (
              <li key={index}>
                {menu.submenu ? (
                  <>
                    <button
                      onClick={() => toggleSubmenu(index)}
                      className={`flex items-center w-full text-gray-600 rounded-lg hover:text-green-600 hover:bg-green-100 p-2 ${
                        isMenuActive
                          ? "bg-green-100 text-green-600 font-bold"
                          : "bg-white"
                      }`}
                    >
                      <MenuIcon name={menu.icon} size="1.5em" />
                      <span className="ml-3">{menu.name}</span>
                      <MenuIcon
                        name={
                          activeMenu === index ? "dropdown" : "dropdown-close"
                        }
                        size="1.5em"
                        className="ml-auto"
                      />
                    </button>

                    {activeMenu === index && (
                      <ul className="pl-0 mt-2 flex flex-col gap-2">
                        {menu.submenu.map((sub, subIndex) => {
                          if (!canSee(sub)) return null;
                          const isSubmenuActive = location.pathname.startsWith(
                            sub.slug
                          );
                          return (
                            <li key={subIndex}>
                              <Link
                                to={sub.slug}
                                className={`flex items-center p-2 rounded-lg ${
                                  isSubmenuActive
                                    ? "bg-green-100 text-green-600 font-bold"
                                    : "text-gray-600 hover:text-green-600 hover:bg-green-100 bg-white"
                                }`}
                              >
                                <MenuIcon name={sub.icon} size="1.5em" />
                                <span className="ml-3">{sub.name}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link
                    to={menu.slug}
                    className={`flex items-center p-2 rounded-lg ${
                      isMenuActive
                        ? "bg-green-100 text-green-600 font-bold"
                        : "text-gray-600 hover:text-green-600 hover:bg-green-100 bg-white"
                    }`}
                  >
                    <MenuIcon name={menu.icon} size="1.5em" />
                    <span className="ml-3">{menu.name}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom Section: Settings & Logout */}
      <div className="px-3 py-4 border-t bg-white">
        <button
          onClick={() => setShowSettingsSubmenu(!showSettingsSubmenu)}
          className={`flex items-center w-full rounded-lg p-2 ${
            isSettingsActive
              ? "bg-green-100 text-green-600 font-bold"
              : "text-gray-600 hover:text-green-600 bg-white hover:bg-green-100"
          }`}
        >
          <MenuIcon name="settings" size="1.5em" />
          <span className="ml-3">Settings</span>
          <MenuIcon
            name={showSettingsSubmenu ? "dropdown" : "dropdown-close"}
            size="1.5em"
            className="ml-auto"
          />
        </button>

        {showSettingsSubmenu && (
          <div className="mt-2 flex flex-col gap-1">
            {settingsSubmenu.map((item, index) => {
              const isActive = location.pathname === item.slug;
              return (
                <Link
                  key={index}
                  to={item.slug}
                  className={`flex items-center p-2 rounded-lg ml-6 ${
                    isActive
                      ? "bg-green-100 text-green-600 font-bold"
                      : "text-gray-600 hover:text-green-600 hover:bg-green-100 bg-white"
                  }`}
                >
                  <MenuIcon name={item.icon} size="1.2em" />
                  <span className="ml-3">{item.name}</span>
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="flex items-center text-gray-600 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg ml-6 mt-2"
            >
              <MenuIcon name="sign-out" size="1.2em" />
              <span className="ml-3">Logout</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
