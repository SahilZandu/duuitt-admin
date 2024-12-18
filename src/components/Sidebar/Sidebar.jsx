import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MenuIcon from '../../lib/MenuIcon/MenuIcon';
import logo from '@/assets/Images/logo.svg';

const Sidebar = () => {
    const handleLogoeut = () => {
        console.log("logout");

    }
    const [menus] = useState([
        { name: "Dashboard", slug: "/dashboard", icon: "home" },
        { name: "Vendor List", slug: "/vendors", icon: "vendor-list", isActive: true },
        { name: "Vendors Profile", slug: "/vendors-profile", icon: "verdor-profile" },
        {
            name: "Vendor Requests",
            icon: "home",
            submenu: [
                { name: "All", slug: "/vendor-requests/all", icon: "home" },
                { name: "Pending", slug: "/vendor-requests/pending", icon: "vendor-request-peding" },
            ],
        },
        { name: "Profile", slug: "/profile", icon: "verdor-profile" },
        {
            name: "Sign Out",
            type: "button",
            icon: "sign-out",
            color: "text-red-600",
            onClick: handleLogoeut,
        },

    ]);

    const [activeMenu, setActiveMenu] = useState(null);

    const toggleSubmenu = (index) => {
        setActiveMenu(activeMenu === index ? null : index);
    };

    return (
        <div className="sidebar bg-[#F2F2F2] h-full">
            <div className="h-[60px] 2xl:h-[90px] flex items-center justify-start px-5 2xl:px-5 py-1.5 2xl:py-2 mt-[20px]">
                <img src={logo}></img>
            </div>
            <ul style={{ listStyle: 'none' }} className='p-[20px]'>
                {menus.map((menu, index) => (
                    <li key={index} style={{ margin: '10px 0' }}>
                        {menu.submenu ? (
                            <>
                                <div
                                    onClick={() => toggleSubmenu(index)}
                                    className='flex items-center gap-[10px] text-black'
                                >
                                    {/* <span style={{ marginRight: '10px' }}>{menu.icon}</span> */}
                                    <MenuIcon name={menu?.icon} size="1em"></MenuIcon>

                                    <h6>{menu?.name}</h6>
                                    <span style={{ marginLeft: 'auto' }}>
                                        {activeMenu === index ? <div className="dropdown ml-auto">
                                            <MenuIcon name="dropdown" size="1em"></MenuIcon>
                                        </div> : <div className="dropdown ml-auto">
                                            <MenuIcon name="dropdown-close" size="1em"></MenuIcon>
                                        </div>}

                                    </span>
                                </div>
                                {activeMenu === index && (
                                    <ul className='pl-[20px]'>
                                        {menu.submenu.map((sub, subIndex) => (
                                            <li key={subIndex} style={{ margin: '5px 0' }}>
                                                <Link to={sub.slug} className='flex gap-[10px] items-center'>
                                                    <MenuIcon name={sub?.icon} size="1em"></MenuIcon>
                                                    {sub.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            <Link
                                to={menu.slug}
                                className='flex items-center gap-[10px] text-black'
                            >
                                <MenuIcon name={menu?.icon} size="1em"></MenuIcon>
                                <h4>{menu.name}</h4>
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Sidebar;
