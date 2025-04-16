import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import MenuIcon from '../../lib/MenuIcon/MenuIcon';
import logo from '@/assets/Images/logo.png';
import { logOut } from '../../lib/utils/auth';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logOut(navigate);
        navigate('/');
    };

    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            handleLogout();
        }
    }, [navigate]);

    const [menus] = useState([
        { name: "Dashboard", slug: "/dashboard", icon: "home" },
        { name: "Vendor", slug: "/vendors", icon: "vendor-list" },
        { name: "Requests", slug: "/vendor-requests/all", icon: "verdor-profile" },
        { name: "Restaurent", slug: "/organization/list", icon: "mdiFood" },
        {
            name: "Dish",
            icon: "home",
            submenu: [
                { name: "Category", slug: "/dish/category/listing", icon: "dish_category" },
                { name: "Dish", slug: "/dish/listing", icon: "dish_listing" },
            ],
        },
        {
            name: "Order",
            icon: "order",
            submenu: [
                { name: "Orders", slug: "/orders/list", icon: "order_listing" },

            ],
        },
        {
            name: "Coupons ",
            slug:"/offers/list",
            icon: "coupons",
        },
        {
            name: "Riders",
            slug: "/rides/list",
            icon: "rider",
        }

    ]);

    const [activeMenu, setActiveMenu] = useState(null);

    const toggleSubmenu = (index) => {
        setActiveMenu(activeMenu === index ? null : index);
    };

    return (
        <div className="flex flex-col gap-5 h-full">
            <div className="brand justify-items-center items-center p-3">
                <img src={logo} alt="Logo" className="w-full max-w-[150px] rounded-[5px]" />
            </div>
            <ul className="px-3 py-0  space-y-2 flex-auto max-h-full overflow-auto">
                {menus.map((menu, index) => {
                    const isMenuActive = location.pathname.startsWith(menu.slug);

                    return (
                        <li key={index}>
                            {menu.submenu ? (
                                <>
                                    <button
                                        onClick={() => toggleSubmenu(index)}
                                        className={`flex items-center bg-white w-full text-gray-600 rounded-lg dark:text-white hover:text-green-600 hover:bg-green-100 dark:hover:bg-gray-700 p-2 border-0 focus:outline-none ${isMenuActive ? 'bg-green-100 text-green-600 font-bold' : ''
                                            }`}
                                    >
                                        <MenuIcon name={menu.icon} size="1.5em" />
                                        <span className="ml-3">{menu.name}</span>
                                        <MenuIcon
                                            name={activeMenu === index ? "dropdown" : "dropdown-close"}
                                            size="1.5em"
                                            className="ml-auto"
                                        />
                                    </button>
                                    {activeMenu === index && (
                                        <ul className="pl-0 mt-2 flex flex-col gap-2">
                                            {menu.submenu.map((sub, subIndex) => {
                                                const isSubmenuActive = location.pathname.startsWith(sub.slug);
                                                return (
                                                    <li key={subIndex}>
                                                        <Link
                                                            to={sub.slug}
                                                            className={`flex items-center p-2 rounded-lg ${isSubmenuActive
                                                                ? 'bg-green-100 text-green-600 font-bold'
                                                                : 'text-gray-600 hover:text-green-600 hover:bg-green-100 dark:hover:bg-gray-700 bg-white'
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
                                    className={`flex items-center p-2 rounded-lg ${isMenuActive
                                        ? 'bg-green-100 text-green-600 font-bold hover:text-green-600'
                                        : 'text-gray-600 hover:text-green-600 hover:bg-green-100 dark:hover:bg-gray-700 bg-white'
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
    );
};

export default Sidebar;
