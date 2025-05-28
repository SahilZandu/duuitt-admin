// src/components/Layout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../../components/Sidebar/Sidebar';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';


const Layout = () => {
    return (
        <div className="min-h-[100vh] z-0">
            <aside className="fixed left-[-200px] md:left-0 w-[170px] xl:w-[200px] 2xl:w-[230px] z-[999] top-0 h-full border border-r-gray-200 bg-white">
                <Sidebar />
            </aside>
            <header className="fixed left-0 pl-[170px] xl:pl-[200px] 2xl:pl-[230px] h-[60px] sm:hidden w-full pl-[0px] z-[998] bg-[#fff] top-0">
                <Header></Header>
            </header>
            <main className="content-wrapper py-4 pl-[170px] xl:pl-[200px] 2xl:pl-[230px] relative pt-[60px] sm:pt-0 xl:pb-[41px] 2xl:pb-[41px] min-h-screen bg-white" >
                <div className="p-5">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
