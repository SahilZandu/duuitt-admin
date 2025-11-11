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
import WalletDetails from "./pages/Admin/Ride/WalletDetails.jsx";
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
import RequireAuth from "./components/Require/RequireAuth";
import RequirePermission from "./components/Require/RequirePermission";
import Unauthorized from "./pages/Unauthorized/Unauthorized";
import TwentyFourHourAutoCancel from "./pages/Orders/TwentyFourHourAutoCancel.jsx";
import NotDeliveredOrder from "./pages/Orders/NotDeliveredOrder.jsx";
import OverAllOrders from "./pages/Orders/OverAllOrders.jsx";
import ViewCompletedCancelledOrder from "./pages/Orders/ViewCompletedCancelledOrder.jsx";
import GoogleMapLogs from "./pages/Orders/GoogleMapLogs.jsx";
import GoogleMapLogsWithoutOrder from "./pages/Orders/GoogleMapLogsWithoutOrder.jsx";

function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        <Route element={<RequireAuth />}>
          <Route element={<Layout />}>
            <Route
              element={
                <RequirePermission module="Dashboard" action="dashboard" />
              }
            >
              <Route path="dashboard" element={<Dashboard />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Support Settings"
                  action="support_settings"
                />
              }
            >
              <Route
                path="settings/profile"
                element={<AdminprofileSettings />}
              />

              <Route path="/dashboard/profile" element={<UserProfile />} />
            </Route>
            {/* Vendors */}
            <Route
              element={
                <RequirePermission module="Vendors" action="vendor_list" />
              }
            >
              <Route path="vendors" element={<VendorList />} />
            </Route>
            <Route
              element={
                <RequirePermission module="Vendors" action="vendor_add" />
              }
            >
              <Route path="vendors/add-vendor" element={<AddVendor />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Vendors"
                  action="vendor_request_list"
                />
              }
            >
              <Route
                path="vendor-requests/all"
                element={<AllVendorRequest />}
              />
              <Route
                path="vendors/vendor-wise-requests-list"
                element={<VendorWiseRequest />}
              />
              <Route
                path="vendor-requests/edit"
                element={<EditAllVendorRequest />}
              />
            </Route>

            {/* Restaurants */}
            <Route
              element={
                <RequirePermission
                  module="Restaurants List"
                  action="restaurant_list"
                />
              }
            >
              <Route
                path="organization/list"
                element={<OrganizationListing />}
              />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Restaurants List"
                  action="restaurant_update"
                />
              }
            >
              <Route
                path="organization/add-edit-org/:_id"
                element={<EditRestaurantDetail />}
              />
            </Route>

            {/* Dish */}
            <Route
              element={<RequirePermission module="Dish" action="dish_list" />}
            >
              <Route path="dish/listing" element={<Listing />} />
            </Route>
            {/* <Route path="/dish/listing" element={<DishListing />} /> */}

            {/* Orders (view details page) - if you have a specific permission, wire it here */}
            <Route
              path="/orders/view-orderDetails"
              element={<ViewOrderDetails />}
            />

            {/* Offers */}
            <Route
              element={
                <RequirePermission module="Coupons" action="coupon_list" />
              }
            >
              <Route path="/offers/list" element={<Coupons />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Coupons"
                  action="coupon_vendor_offer_list"
                />
              }
            >
              <Route path="/offers/vendor-wise" element={<EditVendorOffer />} />
            </Route>

            {/* Riders/Customers */}
            <Route
              element={<RequirePermission module="Riders" action="riders" />}
            >
              <Route path="/riders" element={<RideDetails />} />
              <Route
                path="/riders/wallet/:riderId"
                element={<WalletDetails />}
              />
            </Route>
            {/* <Route
              element={
                <RequirePermission
                  module="Riders"
                  action={["riders", "rider_wallet_details"]}
                />
              }
            >
              <Route path="/riders" element={<RideDetails />} />
              <Route
                path="/riders/wallet/:riderId"
                element={<WalletDetails />}
              />
            </Route> */}
            <Route
              element={
                <RequirePermission module="Customers" action="customers" />
              }
            >
              <Route path="/customers" element={<CustomerDetails />} />
            </Route>

            {/* Banners */}
            <Route
              element={
                <RequirePermission module="Banners" action="banner_list" />
              }
            >
              <Route path="/banner/list" element={<BannerList />} />
            </Route>

            {/* Feedbacks */}
            <Route
              element={
                <RequirePermission
                  module="App FeedBacks"
                  action="app_feeback"
                />
              }
            >
              <Route path="/app-feedbacks" element={<AppFeedBacks />} />
            </Route>

            {/* Distance Rates */}
            <Route
              element={
                <RequirePermission
                  module="Distance Rates Card"
                  action="distance_list"
                />
              }
            >
              <Route
                path="/food/delivery-rate"
                element={<RiderDistanceRateKmList />}
              />
            </Route>

            {/* Fees & Orders Settings - map to list */}
            <Route
              element={
                <RequirePermission
                  module="Fees & Orders Settings"
                  action="fee_order_list"
                />
              }
            >
              <Route
                path="/plateFormFeeSettings/rider-parcel-food"
                element={<RiderParcelFoodFee />}
              />
            </Route>

            {/* Reports */}
            <Route
              element={
                <RequirePermission
                  module="Restaurant Payable"
                  action="restaurant_payable_list"
                />
              }
            >
              <Route
                path="/payment-reports/restaurant-pending"
                element={<RestaurantPendingList />}
              />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Restaurant Payment Settled"
                  action="restaurant_payment_settled"
                />
              }
            >
              <Route
                path="/payment-reports/restaurant-settled"
                element={<RestaurantPaymentSettled />}
              />
            </Route>

            {/* H3 Polygon */}
            <Route
              element={
                <RequirePermission
                  module="Polygon List"
                  action="polygon_list"
                />
              }
            >
              <Route path="/h3-polygon" element={<H3PolygonList />} />
            </Route>
            <Route
              element={
                <RequirePermission module="Polygon List" action="polygon_add" />
              }
            >
              <Route path="/h3-polygon/create" element={<H3PolygonCreate />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Polygon List"
                  action="polygon_update"
                />
              }
            >
              <Route path="/h3-polygon/edit/:id" element={<H3PolygonEdit />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Polygon List"
                  action="polygon_view"
                />
              }
            >
              <Route path="/h3-polygon/view/:id" element={<H3PolygonView />} />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="View Polygon Map"
                  action="view_polygon_map"
                />
              }
            >
              <Route path="/h3-polygon/view-all" element={<ViewH3Polygon />} />
            </Route>

            {/* Settings */}
            <Route
              element={
                <RequirePermission
                  module="Role Permission"
                  action="permission_list"
                />
              }
            >
              <Route
                path="/settings/role-permission"
                element={<RolePermission />}
              />
            </Route>
            <Route
              element={
                <RequirePermission
                  module="Team Member"
                  action="team_member_list"
                />
              }
            >
              <Route path="/settings/team-member" element={<TeamMember />} />
            </Route>

            <Route
              path="/riders/weekly-bill"
              element={<GenerateWeeklyRiderBill />}
            />
            <Route
              path="/riders/overall-report"
              element={<OverallRiderReport />}
            />
            <Route
              path="/orders/4hrs-auto-cancel"
              element={<TwentyFourHourAutoCancel />}
            />
            <Route
              path="/orders/not-delivered-orders"
              element={<NotDeliveredOrder />}
            />
            <Route path="/orders/overall-orders" element={<OverAllOrders />} />
            <Route
              path="/orders/view/:id"
              element={<ViewCompletedCancelledOrder />}
            />
            <Route
              path="/orders/googlemap-logs/:orderId"
              element={<GoogleMapLogs />}
            />
            <Route
              path="/orders/googlemap-logs-without-order"
              element={<GoogleMapLogsWithoutOrder />}
            />

            <Route path="/unauthorized" element={<Unauthorized />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
