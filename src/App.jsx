import { Routes, Route } from "react-router-dom";
import NotFound from "./components/NotFound/NotFound";
import Login from "./pages/Login/Login";
import VerifyOtp from "./pages/VerifyOtp/VerifyOtp";
import Dashboard from "./pages/Admin/Dashboard/Dashboard.jsx";
import Layout from "./pages/Home/Layout";
import VendorList from "./pages/Admin/VendorsList/VendorsList.jsx";
import AddVendor from "./pages/Admin/VendorsList/AddVendor/AddVendor.jsx";
import AllVendorRequest from "./pages/Admin/VendorRequest/AllVendorRequest/AllVendorRequest.jsx";
import EditAllVendorRequest from "./pages/Admin/VendorRequest/AllVendorRequest/EditAllVendorRequest/EditAllVendorRequest.jsx";
import "@mdi/font/css/materialdesignicons.min.css";
import UserProfile from "./pages/User/UserProfile";
import OrganizationListing from "./pages/Admin/Organization/OrganizationListing";
import EditRestaurantDetail from "./pages/Admin/Organization/EditRestaurantDetail";
import Listing from "./pages/Admin/Dishes/Category/Listing";
import DishListing from "./pages/Admin/Dishes/DishListing";
import OrderListing from "./components/RestaurantForms/OrderListing.jsx";
import ViewOrderDetails from "./pages/Admin/Orders/ViewOrderDetails.jsx";
import Coupons from "./pages/Admin/Offers/Coupons.jsx";
import RideDetails from "./pages/Admin/Ride/RideDetails.jsx";
import CustomerDetails from "./pages/Admin/Customer/CustomerDetails.jsx";
import AdminprofileSettings from "./pages/Admin/Settings/AdminprofileSettings.jsx";
import AppFeedBacks from "./pages/Admin/Feedback/AppFeedBacks.jsx";
import BannerList from "./pages/Admin/banner/BannerList.jsx";
import VendorWiseRequest from "./pages/Admin/VendorsList/VendorWiseRequest.jsx";
import EditVendorOffer from "./components/Modal/Offers/EditVendorOffer.jsx";
import RiderParcelFoodFee from "./pages/PlateFormFee/RiderParcelFoodFee.jsx";
import GenerateWeeklyRiderBill from "./pages/WeeklyRiderBill/GenerateWeeklyRiderBill.jsx";
import OverallRiderReport from "./pages/WeeklyRiderBill/OverallRiderReport.jsx";
import RestaurantPendingList from "./pages/PaymentReports/RestaurantPendingList.jsx";
import RestaurantPaymentSettled from "./pages/PaymentReports/RestaurantPaymentSettled.jsx";
import H3PolygonList from "./pages/PolygonMap/H3PolygonList.jsx";
import H3PolygonCreate from "./pages/PolygonMap/H3PolygonCreate.jsx";
import H3PolygonEdit from "./pages/PolygonMap/H3PolygonEdit.jsx";
import H3PolygonView from "./pages/PolygonMap/H3PolygonView.jsx";
import ViewH3Polygon from "./pages/PolygonMap/ViewH3Polygon.jsx";
import RolePermission from "./pages/Admin/Settings/RolePermission.jsx";
import TeamMember from "./pages/Admin/Settings/TeamMember.jsx";
import RiderDistanceRateKmList from "./pages/Admin/RiderDistance/RiderDistanceRateKmList.jsx";

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route element={<Layout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="settings/profile" element={<AdminprofileSettings />} />

          <Route path="/dashboard/profile" element={<UserProfile />} />
          <Route path="vendors" element={<VendorList />} />
          <Route path="vendors/add-vendor" element={<AddVendor />} />
          <Route
            path="vendors/vendor-wise-requests-list"
            element={<VendorWiseRequest />}
          />
          <Route path="vendor-requests/all" element={<AllVendorRequest />} />
          <Route
            path="vendor-requests/edit"
            element={<EditAllVendorRequest />}
          />
          <Route path="organization/list" element={<OrganizationListing />} />
          <Route
            path="organization/add-edit-org/:_id"
            element={<EditRestaurantDetail />}
          />

          <Route path="dish/listing" element={<Listing />} />
          {/* <Route path="/dish/listing" element={<DishListing />} /> */}
          {/* <Route path="/orders/list" element={<OrderListing />} /> */}
          <Route
            path="/orders/view-orderDetails"
            element={<ViewOrderDetails />}
          />
          <Route path="/offers/list" element={<Coupons />} />
          <Route path="/offers/vendor-wise" element={<EditVendorOffer />} />
          <Route path="/riders" element={<RideDetails />} />
          <Route path="/customers" element={<CustomerDetails />} />
          <Route path="/banner/list" element={<BannerList />} />
          <Route path="/app-feedbacks" element={<AppFeedBacks />} />
          <Route
            path="/food/delivery-rate"
            element={<RiderDistanceRateKmList />}
          />

          <Route
            path="/plateFormFeeSettings/rider-parcel-food"
            element={<RiderParcelFoodFee />}
          />
          <Route
            path="/riders/weekly-bill"
            element={<GenerateWeeklyRiderBill />}
          />

          <Route
            path="/riders/overall-report"
            element={<OverallRiderReport />}
          />
          <Route
            path="/payment-reports/restaurant-pending"
            element={<RestaurantPendingList />}
          />
          <Route
            path="/payment-reports/restaurant-settled"
            element={<RestaurantPaymentSettled />}
          />
          <Route path="/h3-polygon" element={<H3PolygonList />} />
          <Route path="/h3-polygon/create" element={<H3PolygonCreate />} />
          <Route path="/h3-polygon/edit/:id" element={<H3PolygonEdit />} />
          <Route path="/h3-polygon/view/:id" element={<H3PolygonView />} />
          <Route path="/h3-polygon/view-all" element={<ViewH3Polygon />} />
          {/* <Route path="/view-h3-polygon" element={<ViewH3Polygon />} /> */}

          {/* Settings Routes */}
          <Route
            path="/settings/role-permission"
            element={<RolePermission />}
          />
          <Route path="/settings/team-member" element={<TeamMember />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
