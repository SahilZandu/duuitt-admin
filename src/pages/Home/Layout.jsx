// src/components/Layout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar/Sidebar';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';


const Layout = () => {
    return (
        <div className="min-h-[100vh] z-0">
            <aside className="fixed xl:left-0 left-[-200px] w-[200px] 2xl:w-[260px] z-[999] top-0 h-full border border-r-gray-200 bg-[#f3f3f3]">
                <Sidebar />
            </aside>
            <header className="fixed left-0 h-[60px] xl:pl-[200px] 2xl:pl-[260px] 2xl:h-[90px] w-full pl-[0px] ]  z-[998] bg-[#fff] top-0">
                <Header></Header>
            </header>
            <main className="content-wrapper pl-0 xl:pl-[200px] 2xl:pl-[260px] relative pt-[60px] 2xl:pt-[90px]" >
                <div className="content relative p-6 2xl:p-10 min-h-[calc(100vh-120px-90px-40px)]">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
