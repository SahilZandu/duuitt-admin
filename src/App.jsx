// import { useState } from 'react'
// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
// import './App.css'
// import Login from './pages/Login/Login'

// function App() {

//   return (
//     <>
//       <Login />
//     </>
//   )
// }

// export default App;

import { Routes, Route } from 'react-router-dom'
import NotFound from './components/NotFound/NotFound'
import Login from './pages/Login/Login'
import VerifyOtp from './pages/VerifyOtp/VerifyOtp'
import Dashboard from './pages/Home/Dashboard/Dashboard'
import Layout from './pages/Home/Layout'
import VendorList from './pages/Home/VendorsList/VendorsList'
import AddVendor from './pages/Home/VendorsList/AddVendor/AddVendor'
import AllVendorRequest from './pages/Home/VendorRequest/AllVendorRequest/AllVendorRequest'
import PendingVendorRequest from './pages/Home/VendorRequest/PendingVendorRequest/PendingVendorRequest'
import EditAllVendorRequest from './pages/Home/VendorRequest/AllVendorRequest/EditAllVendorRequest/EditAllVendorRequest'

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="vendors" element={<VendorList />} />
          <Route path="vendors/add-vendor" element={<AddVendor />} />
          <Route path="vendor-requests/all" element={<AllVendorRequest />} />
          <Route path="/vendor-requests/pending" element={<PendingVendorRequest />} />
          <Route path="/edit-vendor-request" element={<EditAllVendorRequest />} />

          
        </Route>
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App

