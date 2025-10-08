import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { toast } from "react-toastify";

import apiRequest from "../../../lib/utils/apiInstance";
import { fetchUserPermissions, hasPermission } from "../../../utils/permission";

import BasicDetail from "../../../components/RestaurantForms/BasicDetail";
import BankDetail from "../../../components/RestaurantForms/BankDetail";
import TimingForm from "../../../components/RestaurantForms/TimingForm";
import Products from "../../../components/RestaurantForms/Products";
import TeamListing from "../../../components/RestaurantForms/TeamListing";
import OrderListing from "../../../components/RestaurantForms/OrderListing";

const EditRestaurantDetail = () => {
  const navigate = useNavigate();
  const id = useParams()?._id;
  const [initialFormData, setInitialFormData] = useState(null);
  const [formData, setFormData] = useState({
    banner: null,
    name: "",
    address: "",
    phone: "",
    email: "",
    bankName: "",
    bankAccountNumber: "",
    bankAccountName: "",
    bankBranch: "",
    bankIfsc: "",
    bankSwift: "",
    bankSwiftCode: "",
    bankRoutingNumber: "",
    restaurant_charge: 0,
    about: "",
    date_of_founding: "",
    minimum_order_value: "",
    minimum_order_preparation_time: "",
    veg_non_veg: "",
    gst_percentage: 0,
    is_online: false,
    admin_commission: 0,
    location: {
      coordinates: [0, 0],
      type: "Point",
    },
  });

  const [userPermissions, setUserPermissions] = useState({});

  useEffect(() => {
    if (id) {
      handleRestaurantData();
      loadUserPermissions();
    }
  }, [id]);

  const loadUserPermissions = async () => {
    try {
      const permissions = await fetchUserPermissions();
      setUserPermissions(permissions);
    } catch (error) {
      console.error("Error loading user permissions:", error);
      setUserPermissions({});
    }
  };

  const handleRestaurantData = async () => {
    try {
      const response = await apiRequest("POST", "/restaurant/get", {
        restaurant_id: id,
      });

      if (response?.data?.data?.length > 0) {
        const restaurant = response.data.data[0];
        const bankDetails = restaurant.vendor?.bank_detail || {};

        const fetchedData = {
          name: restaurant.name || "",
          email: restaurant.email || "",
          phone: restaurant.phone || "",
          about: restaurant.about || "",
          vendor_id: restaurant.vendor_id || "",
          minimum_order_value: restaurant.minimum_order_value || "",
          minimum_order_preparation_time:
            restaurant.minimum_order_preparation_time || "",
          veg_non_veg: restaurant.veg_non_veg || "",
          is_online: restaurant.is_online || false,
          location:
            restaurant.location ||
            JSON.stringify({ type: "Point", coordinates: [0, 0] }),
          banner: restaurant.banner || null,
          address: restaurant.address || "",
          bankName: bankDetails.bank_name || "",
          bankAccountNumber: bankDetails.account_number || "",
          bankIfsc: bankDetails.ifsc_code || "",
          gst_percentage: restaurant.gst_percentage || "",
          admin_commission: restaurant.admin_commission || "",
          restaurant_charge: restaurant.restaurant_charge || "",
          timings: restaurant.timings || {
            is_all_day: false,
            all_days: {},
            specified: [],
          },
        };

        setFormData(fetchedData);
        setInitialFormData(fetchedData);
      } else {
        console.warn("No restaurant data found for the given ID.");
      }
    } catch (error) {
      console.error("Error fetching restaurant data:", error);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (tab, data) => {
    try {
      const updatedFields = {
        vendor_id: data.vendor_id || "",
        restaurant_id: id,
      };

      Object.keys(data).forEach((key) => {
        if (
          JSON.stringify(data[key]) !==
          JSON.stringify(initialFormData?.[key] || "")
        ) {
          updatedFields[key] = data[key];
        }
      });

      if (tab === "basic-detail") {
        const bankFields = [
          "bankName",
          "bankAccountNumber",
          "bankAccountName",
          "bankBranch",
          "bankIfsc",
          "bankSwift",
          "bankSwiftCode",
          "bankRoutingNumber",
        ];
        bankFields.forEach((field) => delete updatedFields[field]);
      }

      const formDataObj = new FormData();
      Object.keys(updatedFields).forEach((key) => {
        if (key === "banner" && updatedFields.banner instanceof File) {
          formDataObj.append("banner", updatedFields.banner);
        } else if (
          updatedFields[key] !== null &&
          updatedFields[key] !== undefined
        ) {
          formDataObj.append(key, updatedFields[key]);
        }
      });

      const response = await apiRequest(
        "POST",
        "/restaurant/update",
        formDataObj
      );

      if (response?.statusCode == 200 || response?.status == 201) {
        toast.success(response?.message || "Restaurant updated successfully");
      } else {
        toast.error(response?.message || "Something went wrong");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error.message);
    }
  };

  const toCamelCase = (str) =>
    str
      ?.toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  // ✅ Collect available tabs dynamically (fixes wrong panel display)
  const availableTabs = [
    hasPermission(userPermissions, "Restaurants List", "restaurant_update") && {
      label: "General Information",
      content: (
        <BasicDetail
          formData={formData}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
        />
      ),
    },
    hasPermission(
      userPermissions,
      "Restaurants List",
      "restaurant_bank_view"
    ) && {
      label: "Bank Detail",
      content: <BankDetail formData={formData} />,
    },
    hasPermission(
      userPermissions,
      "Restaurants List",
      "restaurant_timing_view"
    ) && {
      label: "Timing",
      content: <TimingForm formData={formData} restaurant_id={id} />,
    },
    hasPermission(
      userPermissions,
      "Restaurants List",
      "restaurant_products_view"
    ) && {
      label: "Products",
      content: (
        <div className="pt-4">
          <Products formData={formData} restaurant_id={id} />
        </div>
      ),
    },
    hasPermission(
      userPermissions,
      "Restaurants List",
      "restaurant_team_view"
    ) && {
      label: "Team Member",
      content: <TeamListing restaurant_id={id} />,
    },
    hasPermission(
      userPermissions,
      "Restaurants List",
      "restaurant_order_view"
    ) && {
      label: "Order",
      content: <OrderListing restaurant_id={id} />,
    },
  ].filter(Boolean); // remove nulls

  return (
    <div className="page">
      <div className="page__header text-center py-4">
        <h2 className="text-xl font-semibold mx-auto">
          <span className="text-green-500">{toCamelCase(formData?.name)}</span>
          <button
            type="button"
            onClick={() => navigate("/organization/list")}
            className="text-gray-900 float-start hover:text-white border border-gray-800 hover:bg-gray-900 focus:ring-4 focus:outline-none focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
          >
            <i className="mdi mdi-arrow-left"></i> Back
          </button>
        </h2>
      </div>

      <div className="page__content py-2">
        <div className="page__content__form">
          <Tabs className="py-8">
            <TabList className="text-green gap-3 bg-green-100">
              {availableTabs.map((tab, index) => (
                <Tab key={index}>{tab.label}</Tab>
              ))}
            </TabList>

            {availableTabs.map((tab, index) => (
              <TabPanel key={index}>{tab.content}</TabPanel>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default EditRestaurantDetail;
