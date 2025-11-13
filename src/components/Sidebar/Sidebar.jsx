import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import MenuIcon from "../../lib/MenuIcon/MenuIcon";
import logo from "@/assets/Images/logo.png";
import { logOut } from "../../lib/utils/auth";

const Sidebar = ({ onClose, onMenuClick }) => {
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
    Restaurants: ["Restaurants List", "Vendors", "Requests", "Dish", "Coupons", "Restaurant Payable", "Restaurant Payment Settled"],
    "Restaurants List": ["Restaurants List"],
    Dish: ["Dish"],
    Coupons: ["Coupons"],
    "Restaurant Payable": ["Restaurant Payable"],
    "Restaurant Payment Settled": ["Restaurant Payment Settled"],
    Banners: ["Banners"],
    "App Feedback": ["App FeedBacks"],
    "Rider Reports": ["Rider Reports"],
    "Overall Rider Report": ["Rider Reports"],
    "Send Mail Weekly": ["Rider Reports"],
    "H3 Polygon": ["Polygon List", "View Polygon Map"],
    "Polygon List": ["Polygon List"],
    "View Polygon Map": ["View Polygon Map"],
    Orders: ["Orders"],
    "All Orders": ["Orders"],
    "4-Hour Auto Cancel": ["Orders"],
    "Not Delivered Orders": ["Orders"],
    "Google Map Logs": ["Orders"],
    Settings: ["Distance Rates Card", "Fees & Orders Settings", "Role Permission", "Team Member", "Support Settings"],
    "Delivery Rates": ["Distance Rates Card"],
    "Fees & Orders Settings": ["Fees & Orders Settings"],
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
          matchPattern: "/organization/", // Match any organization route
        },
        { name: "Dish", slug: "/dish/listing", icon: "dish_category" },
        { 
          name: "Coupons", 
          slug: "/offers/list", 
          icon: "coupons",
          matchPattern: "/offers/", // Match any offers route (list, vendor-wise, etc.)
        },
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
    { name: "Banners", slug: "/banner/list", icon: "image" },
    { name: "App Feedback", slug: "/app-feedbacks", icon: "feedbacks" },
    {
      name: "Rider Reports",
      icon: "rider-bike",
      submenu: [
        {
          name: "Overall Rider Report",
          slug: "/riders/overall-report",
          icon: "file-text",
        },
        {
          name: "Send Mail Weekly",
          slug: "/riders/weekly-bill",
          icon: "file-text",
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
          name: "All Orders",
          slug: "/orders/overall-orders",
          icon: "file-text",
          matchPattern: "/orders/view", // Match order detail pages (/orders/view/:id and /orders/view-orderDetails)
          matchPattern2: "/orders/googlemap-logs/", // Match order log pages
        },
        {
          name: "4-Hour Auto Cancel",
          slug: "/orders/4hrs-auto-cancel",
          icon: "file-text",
        },
        {
          name: "Not Delivered Orders",
          slug: "/orders/not-delivered-orders",
          icon: "file-text",
        },
        {
          name: "Google Map Logs",
          slug: "/orders/googlemap-logs-without-order",
          icon: "map-pin",
        },
      ],
    },
    {
      name: "Settings",
      icon: "settings",
      submenu: [
        { name: "Delivery Rates", slug: "/food/delivery-rate", icon: "map-pin" },
        { name: "Fees & Orders Settings", slug: "/plateFormFeeSettings/rider-parcel-food", icon: "settings-cog" },
        { name: "Role Permission", slug: "/settings/role-permission", icon: "settings" },
        { name: "Team Member", slug: "/settings/team-member", icon: "customers" },
        { name: "Support Settings", slug: "/settings/profile", icon: "settings" },
      ],
    },
  ]);

  const toggleSubmenu = (index) => {
    setActiveMenu(activeMenu === index ? null : index);
  };

  const isSettingsActive = location.pathname.startsWith("/settings") || 
    location.pathname.startsWith("/plateFormFeeSettings") ||
    location.pathname.startsWith("/food/delivery-rate");

  // Auto-open submenu if any of its child pages are active
  useEffect(() => {
    menus.forEach((menu, index) => {
      if (menu.submenu) {
        const hasActiveChild = menu.submenu.some((sub) => {
          const isActive = location.pathname.startsWith(sub.slug) || 
                          location.pathname === sub.slug ||
                          (sub.slug === "/plateFormFeeSettings/rider-parcel-food" && 
                           location.pathname.startsWith("/plateFormFeeSettings")) ||
                          (sub.matchPattern && location.pathname.startsWith(sub.matchPattern)) ||
                          (sub.matchPattern2 && location.pathname.startsWith(sub.matchPattern2));
          return isActive;
        });
        
        if (hasActiveChild) {
          setActiveMenu(index);
        }
      }
    });
  }, [location.pathname, menus]);

  // Close sidebar on mobile when clicking a link
  const handleLinkClick = () => {
    if (onClose && window.innerWidth < 768) {
      onClose();
    }
  };

  // Format text: remove special characters, capitalize first letter of each word
  const formatText = (text) => {
    if (!text) return "";
    return text
      .replace(/[_-]/g, " ") // Replace underscores and hyphens with spaces
      .replace(/\s+/g, " ") // Replace multiple spaces with single space
      .trim() // Remove leading/trailing spaces
      .split(" ") // Split into words
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()) // Capitalize first letter of each word
      .join(" "); // Join with spaces
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Top Section: Logo & User Info */}
      <div className="p-2 sm:p-3 border-b border-gray-200 relative">
        {/* Mobile Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 md:hidden p-1.5 sm:p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors z-10"
            aria-label="Close sidebar"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
        
        <div className="flex flex-col items-center">
          {/* Logo */}
          <img
            src={logo}
            alt="Logo"
            className="w-full max-w-[120px] sm:max-w-[140px] md:max-w-[130px] xl:max-w-[150px] rounded-[5px]"
          />

          {/* Admin Avatar + Info */}
          <div className="flex flex-col items-center mt-3 sm:mt-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-12 md:h-12 xl:w-16 xl:h-16 rounded-full bg-gray-200 overflow-hidden border border-gray-300">
              <img
                src={
                  user.avatar ||
                  "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg"
                }
                alt="User Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="mt-1.5 sm:mt-2 text-gray-800 font-semibold text-xs sm:text-sm md:text-xs xl:text-sm truncate max-w-full px-2">
              {formatText(user.name) || "Admin"}
            </span>
            <span className="text-[10px] sm:text-xs md:text-[10px] xl:text-xs text-gray-500 truncate max-w-full px-2">
              {formatText(user.type) || "Administrator"}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section: Sidebar Menu */}
      <div className="flex-1 overflow-y-auto px-2 sm:px-3 space-y-1.5 sm:space-y-2 mt-2 sm:mt-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
        <ul className="space-y-1 sm:space-y-1.5 md:space-y-2">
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
              ? menu.submenu.some((sub) => {
                  const isActive = location.pathname.startsWith(sub.slug) || 
                                  location.pathname === sub.slug ||
                                  (sub.slug === "/plateFormFeeSettings/rider-parcel-food" && 
                                   location.pathname.startsWith("/plateFormFeeSettings")) ||
                                  (sub.matchPattern && location.pathname.startsWith(sub.matchPattern)) ||
                                  (sub.matchPattern2 && location.pathname.startsWith(sub.matchPattern2));
                  return isActive;
                }) || (menu.name === "Settings" && isSettingsActive)
              : location.pathname === menu.slug || 
                location.pathname.startsWith(menu.slug + "/") ||
                (menu.name === "Settings" && isSettingsActive);

            return (
              <li key={index}>
                {menu.submenu ? (
                  <>
                    <button
                      onClick={() => toggleSubmenu(index)}
                      className={`flex items-center w-full text-gray-600 rounded-lg hover:text-green-600 hover:bg-green-100 p-1.5 sm:p-2 text-xs sm:text-sm md:text-xs xl:text-sm lg:text-base transition-colors ${
                        isMenuActive
                          ? "bg-green-100 text-green-600 font-bold"
                          : "bg-white"
                      }`}
                    >
                      <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                        <MenuIcon name={menu.icon} size="1em" />
                      </div>
                      <span className="ml-1.5 truncate flex-1">{menu.name}</span>
                      <div className="ml-auto flex-shrink-0 w-5 h-5 flex items-center justify-center">
                        <MenuIcon
                          name={
                            activeMenu === index ? "dropdown" : "dropdown-close"
                          }
                          size="1em"
                        />
                      </div>
                    </button>

                    {activeMenu === index && (
                      <ul className="pl-0 mt-1 sm:mt-2 flex flex-col gap-1 sm:gap-1.5 md:gap-2">
                        {menu.submenu.map((sub, subIndex) => {
                          if (!canSee(sub)) return null;
                          const isSubmenuActive = location.pathname.startsWith(sub.slug) || 
                            location.pathname === sub.slug ||
                            (sub.slug === "/plateFormFeeSettings/rider-parcel-food" && 
                             location.pathname.startsWith("/plateFormFeeSettings")) ||
                            (sub.matchPattern && location.pathname.startsWith(sub.matchPattern)) ||
                            (sub.matchPattern2 && location.pathname.startsWith(sub.matchPattern2));
                          return (
                            <li key={subIndex}>
                              <Link
                                to={sub.slug}
                                onClick={handleLinkClick}
                                className={`flex items-center p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm md:text-xs xl:text-sm lg:text-base transition-colors ${
                                  isSubmenuActive
                                    ? "bg-green-100 text-green-600 font-bold"
                                    : "text-gray-600 hover:text-green-600 hover:bg-green-100 bg-white"
                                }`}
                              >
                                <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                                  <MenuIcon name={sub.icon} size="1em" />
                                </div>
                                <span className="ml-1.5 truncate">{sub.name}</span>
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
                    onClick={handleLinkClick}
                    className={`flex items-center p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm md:text-xs xl:text-sm lg:text-base transition-colors ${
                      isMenuActive
                        ? "bg-green-100 text-green-600 font-bold"
                        : "text-gray-600 hover:text-green-600 hover:bg-green-100 bg-white"
                    }`}
                  >
                    <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                      <MenuIcon name={menu.icon} size="1em" />
                    </div>
                    <span className="ml-1.5 truncate">{menu.name}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom Section: Logout */}
      <div className="px-2 sm:px-3 py-2 sm:py-3 md:py-4 border-t border-gray-200 bg-white">
        <button
          onClick={handleLogout}
          className="flex items-center w-full text-gray-600 hover:text-red-600 hover:bg-red-50 p-1.5 sm:p-2 rounded-lg text-xs sm:text-sm md:text-xs xl:text-sm lg:text-base transition-colors"
        >
          <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
            <MenuIcon name="sign-out" size="1em" />
          </div>
          <span className="ml-1.5 truncate">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
