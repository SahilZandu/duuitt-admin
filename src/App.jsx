import { Routes, Route } from 'react-router-dom'
import NotFound from './components/NotFound/NotFound'
import Login from './pages/Login/Login'
import VerifyOtp from './pages/VerifyOtp/VerifyOtp'
import Dashboard from './pages/Home/Dashboard/Dashboard'
import Layout from './pages/Home/Layout'
import VendorList from './pages/Home/VendorsList/VendorsList'
import AddVendor from './pages/Home/VendorsList/AddVendor/AddVendor'
import AllVendorRequest from './pages/Home/VendorRequest/AllVendorRequest/AllVendorRequest'
import EditAllVendorRequest from './pages/Home/VendorRequest/AllVendorRequest/EditAllVendorRequest/EditAllVendorRequest'
import '@mdi/font/css/materialdesignicons.min.css'
import UserProfile from './pages/User/UserProfile'
import OrganizationListing from './pages/Admin/Organization/OrganizationListing'
import EditRestaurantDetail from './pages/Admin/Organization/EditRestaurantDetail'
import Listing from './pages/Admin/Dishes/Category/Listing'
import DishListing from './pages/Admin/Dishes/DishListing'
import AddProduct from './components/RestaurantForms/Products/AddProduct.jsx';


function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="/dashboard/profile" element={<UserProfile />} />
          <Route path="vendors" element={<VendorList />} />
          <Route path="vendors/add-vendor" element={<AddVendor />} />
          <Route path="vendor-requests/all" element={<AllVendorRequest />} />
          <Route path="vendor-requests/edit" element={<EditAllVendorRequest />} />
          <Route path="organization/list" element={<OrganizationListing />} />
          <Route path="organization/add-edit-org/:_id" element={<EditRestaurantDetail />} />
          <Route element={<Layout />}>
            <Route path="/products/add-product/:id" element={<AddProduct />} />
          </Route>

          <Route path="dish/category/listing" element={<Listing />} />
          <Route path="/dish/listing" element={<DishListing />} />





        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default App

