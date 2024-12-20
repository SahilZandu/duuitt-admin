import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import MenuIcon from '../../lib/MenuIcon/MenuIcon';
import logo from '@/assets/Images/logo.svg';
import { logOut } from '../../lib/utils/auth';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();  // Used to get the current path for active menu

    // Define handleLogout before using it
    const handleLogout = () => {
        logOut(navigate);
        navigate('/');
    };

    // Check if the access token exists in localStorage when the component mounts
    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            handleLogout(); // Log out if no access token is found
        }
    }, [navigate]);

    const [menus] = useState([
        { name: "Dashboard", slug: "/dashboard", icon: "home" },
        { name: "Vendor List", slug: "/vendors", icon: "vendor-list" },
        { name: "Vendors Profile", slug: "/vendor-requests/all", icon: "verdor-profile" },
        // {
        //     name: "Vendor Requests",
        //     icon: "home",
        //     color: "text-red-600", // Apply the color here
        //     submenu: [
        //         { name: "All", slug: "/vendor-requests/all", icon: "home" },
        //         { name: "Pending", slug: "/vendor-requests/pending", icon: "vendor-request-peding" },
        //     ],
        // },
        // { name: "Profile", slug: "/profile", icon: "vendor-profile" },
        
    ]);

    const [activeMenu, setActiveMenu] = useState(null);

    const toggleSubmenu = (index) => {
        setActiveMenu(activeMenu === index ? null : index);
    };

    return (
        <div className="sidebar bg-[#F2F2F2] h-full">
            <div className="h-[60px] 2xl:h-[90px] flex items-center justify-start px-5 2xl:px-5 py-1.5 2xl:py-2 mt-[20px]">
                <img src={logo} alt="Logo" className="w-10 h-10" />
            </div>
            <ul className="p-[20px] space-y-4">
                {menus.map((menu, index) => (
                    <li key={index}>
                        {menu.submenu ? (
                            <>
                                <div onClick={() => toggleSubmenu(index)} className={`flex items-center gap-4 ${menu.color || ""}`}>
                                    <MenuIcon name={menu?.icon} size="1.5em" />
                                    <h6 className="hidden sm:block">{menu?.name}</h6>
                                    <MenuIcon
                                        name={activeMenu === index ? "dropdown" : "dropdown-close"}
                                        size="1.5em"
                                        className="ml-auto"
                                    />
                                </div>
                                {activeMenu === index && (
                                    <ul className="pl-6">
                                        {menu.submenu.map((sub, subIndex) => (
                                            <li key={subIndex} className="my-2">
                                                <Link to={sub.slug} className="flex gap-4 items-center">
                                                    <MenuIcon name={sub?.icon} size="1.5em" />
                                                    <span className="hidden sm:block">{sub.name}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            menu.onClick ? (
                                <Link
                                    to={menu.slug}
                                    onClick={menu.onClick}
                                    className={`flex items-center gap-4 ${menu.color || ""}`}
                                >
                                    <MenuIcon name={menu?.icon} size="1.5em" />
                                    <h4 className="hidden sm:block">{menu.name}</h4>
                                </Link>
                            ) : (
                                <Link
                                    to={menu.slug}
                                    className={`flex items-center gap-4 ${location.pathname === menu.slug ? 'text-blue-600 font-bold' : 'text-black'}`}
                                >
                                    <MenuIcon name={menu?.icon} size="1.5em" />
                                    <h4 className="hidden sm:block">{menu.name}</h4>
                                </Link>
                            )
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Sidebar;
