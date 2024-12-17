import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MenuIcon from '../../lib/MenuIcon/MenuIcon';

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
            <div className="logo" style={{ textAlign: 'center' }}>
                <h1>Duuitt</h1>
            </div>
            <ul style={{ listStyle: 'none' }} className='p-[20px]'>
                {menus.map((menu, index) => (
                    <li key={index} style={{ margin: '10px 0' }}>
                        {menu.submenu ? (
                            <>
                                <div
                                    onClick={() => toggleSubmenu(index)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        cursor: 'pointer',
                                        color: '#333',
                                    }}
                                >
                                    {/* <span style={{ marginRight: '10px' }}>{menu.icon}</span> */}
                                    <MenuIcon name={menu?.icon} size="1em"></MenuIcon>

                                    {menu.name}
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
                            // style={{
                            //     textDecoration: 'none',
                            //     color: menu.isDisabled ? '#ccc' : '#333',
                            //     pointerEvents: menu.isDisabled ? 'none' : 'auto',
                            //     display: 'flex',
                            //     alignItems: 'center',
                            // }}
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
