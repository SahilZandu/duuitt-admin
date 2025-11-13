// src/components/Layout.js
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar/Sidebar';
import Footer from '../../components/Footer/Footer';


const Layout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    // Prevent body scroll when sidebar is open on mobile
    useEffect(() => {
        if (sidebarOpen && window.innerWidth < 768) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [sidebarOpen]);

    return (
        <div className="min-h-[100vh] z-0">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-[998] md:hidden transition-opacity duration-300"
                    onClick={closeSidebar}
                ></div>
            )}
            
            {/* Sidebar */}
            <aside className={`fixed top-0 h-full border-r border-gray-200 bg-white z-[999] transition-transform duration-300 ease-in-out
                ${sidebarOpen ? 'left-0' : '-left-full'} 
                md:left-0 
                w-[250px] md:w-[170px] xl:w-[200px] 2xl:w-[230px]`}>
                <Sidebar onClose={closeSidebar} onMenuClick={toggleSidebar} />
            </aside>

            {/* Mobile Hamburger Button - Always Visible */}
            {!sidebarOpen && (
                <button
                    onClick={toggleSidebar}
                    className="fixed top-2 left-2 sm:top-3 sm:left-3 md:hidden z-[1000] bg-white border-2 border-gray-400 rounded-lg p-2 shadow-xl hover:bg-gray-50 hover:border-gray-500 active:bg-gray-100 transition-all"
                    aria-label="Toggle sidebar"
                    style={{ width: '40px', height: '40px' }}
                >
                    <svg
                        className="w-5 h-5 text-gray-800"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={2.5}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                        />
                    </svg>
                </button>
            )}

            {/* Main Content */}
            <main className={`content-wrapper py-3 sm:py-4 relative xl:pb-[41px] 2xl:pb-[41px] min-h-screen bg-white transition-all duration-300
                ${sidebarOpen ? 'pl-0' : 'pl-0'} 
                md:pl-[170px] 
                xl:pl-[200px] 
                2xl:pl-[230px]`}>
                <div className="p-3 sm:p-4 md:p-5 mobile-content-wrapper">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
