import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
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
    avatar:
      "https://upload.wikimedia.org/wikipedia/commons/a/ac/Default_pfp.jpg",
  });

  const handleLogout = () => {
    logOut(navigate);
    navigate("/");
  };

  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      handleLogout();
    }

    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser({
        name: storedUser.name || "John Doe",
        avatar: storedUser.avatar || "/path/to/default-avatar.png",
      });
    }
  }, [navigate]);

  const [menus] = useState([
    { name: "Dashboard", slug: "/dashboard", icon: "home" },
    { name: "Customers", slug: "/customers", icon: "customers" },
    { name: "Riders", slug: "/riders", icon: "riders" },
    {
      name: "Restaurents",
      icon: "mdiFood",
      submenu: [
        { name: "Vendors", slug: "/vendors", icon: "vendor-list" },
        {
          name: "Requests",
          slug: "/vendor-requests/all",
          icon: "vendor-profile",
        },
        { name: "Restaurents", slug: "/organization/list", icon: "mdiFood" },
        { name: "Dish", slug: "/dish/listing", icon: "dish_category" },
      ],
    },

    { name: "Banners", slug: "/banner/list", icon: "image" },
    { name: "Coupons", slug: "/offers/list", icon: "coupons" },
    { name: "App FeedBacks", slug: "/app-feedbacks", icon: "feedbacks" },
    {
      name: "Rate Card Settings",
      slug: "/food/delivery-rate",
      icon: "map-pin",
    },
    {
      name: "PlatFormFee Settings",
      icon: "settings-cog",
      slug: "/plateFormFeeSettings/rider-parcel-food",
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
        {
          name: "Polygon List",
          slug: "/h3-polygon",
          icon: "h3-polygon",
        },
        {
          name: "View Polygon Map",
          slug: "/h3-polygon/view-all",
          icon: "view-h3-polygon-map",
        },
      ],
    },
  ]);

  // Settings submenu items
  const settingsSubmenu = [
    { name: "Support Settings", slug: "/settings/profile", icon: "settings" },
  ];

  const toggleSubmenu = (index) => {
    setActiveMenu(activeMenu === index ? null : index);
  };

  // Check if any settings route is active
  const isSettingsActive = location.pathname.startsWith("/settings");

  // Auto-expand settings submenu if on settings page
  useEffect(() => {
    if (isSettingsActive) {
      setShowSettingsSubmenu(true);
    }
  }, [isSettingsActive]);

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Logo and user info */}
      <div className="p-3 flex flex-col items-center">
        <img
          src={logo}
          alt="Logo"
          className="w-full max-w-[150px] rounded-[5px]"
        />

        {/* User profile below logo */}
        <div className="flex flex-col items-center mt-4">
          <div className="w-16 h-16 rounded-full bg-gray-200 overflow-hidden border">
            <img
              src={user.avatar}
              alt="User Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="mt-2 text-gray-800 font-semibold text-sm">
            {user.name}
          </span>
        </div>
      </div>

      {/* Scrollable menu */}
      <div className="flex-1 overflow-y-auto px-3 space-y-2">
        <ul className="space-y-2">
          {menus.map((menu, index) => {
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

      {/* Fixed Settings at Bottom */}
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
