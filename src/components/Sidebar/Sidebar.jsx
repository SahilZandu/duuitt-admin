import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import MenuIcon from '../../lib/MenuIcon/MenuIcon';
import logo from '@/assets/Images/logo.svg';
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
        { name: "Vendor List", slug: "/vendors", icon: "vendor-list" },
        { name: "Vendors Requests", slug: "/vendor-requests/all", icon: "verdor-profile" },
        { name: "Organization Listing", slug: "/organization/list", icon: "mdiFood" },
        {
            name: "Dishes",
            icon: "home",
            submenu: [
                { name: "Category", slug: "dish/category/listing", icon: "dish-category" },
                { name: "Pending", slug: "/vendor-requests/pending", icon: "vendor-request-peding" },
            ],
        }
    ]);

    const [activeMenu, setActiveMenu] = useState(null);

    const toggleSubmenu = (index) => {
        setActiveMenu(activeMenu === index ? null : index);
    };

    return (
        <aside
            className="fixed top-[88px] left-0 z-40 w-64 h-[calc(100vh-90px)] bg-gray-50 dark:bg-gray-800 transition-transform -translate-x-full sm:translate-x-0"
            aria-label="Sidebar"
        >
            <ul className="px-3 py-4 space-y-2">
                {menus.map((menu, index) => (
                    <li key={index}>
                        {menu.submenu ? (
                            <>
                                <button
                                    onClick={() => toggleSubmenu(index)}
                                    className="flex items-center w-full text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 p-2"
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
                                    <ul className="pl-6">
                                        {menu.submenu.map((sub, subIndex) => (
                                            <li key={subIndex}>
                                                <Link
                                                    to={sub.slug}
                                                    className="flex items-center p-2 rounded-lg text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700"
                                                >
                                                    <MenuIcon name={sub.icon} size="1.5em" />
                                                    <span className="ml-3">{sub.name}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            <Link
                                to={menu.slug}
                                className={`flex items-center p-2 rounded-lg ${location.pathname.startsWith(menu.slug)  // Match if URL starts with the slug
                                        ? 'bg-blue-100 text-blue-600 font-bold'
                                        : 'text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                            >
                                <MenuIcon name={menu.icon} size="1.5em" />
                                <span className="ml-3">{menu.name}</span>
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </aside>
    );
};

export default Sidebar;
