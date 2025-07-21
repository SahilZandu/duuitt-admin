import React, { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import BasicDetail from '../../../components/RestaurantForms/BasicDetail';
import BankDetail from '../../../components/RestaurantForms/BankDetail';
import TimingForm from '../../../components/RestaurantForms/TimingForm';

import apiRequest from '../../../lib/utils/apiInstance';
import { toast } from 'react-toastify';
import Products from '../../../components/RestaurantForms/Products';
import TeamListing from '../../../components/RestaurantForms/TeamListing';
import OrderListing from '../../../components/RestaurantForms/OrderListing';
import RequestHistory from '../../../components/RestaurantForms/RequestHistory';
const EditRestaurantDetail = () => {
    const navigate = useNavigate();
    const id = useParams()?._id;
    const [initialFormData, setInitialFormData] = useState(null);
    const [formData, setFormData] = useState({
        banner: null,
        name: '',
        address: '',
        phone: '',
        email: '',
        bankName: '',
        bankAccountNumber: '',
        bankAccountName: '',
        bankBranch: '',
        bankIfsc: '',
        bankSwift: '',
        bankSwiftCode: '',
        bankRoutingNumber: '',
        restaurant_charge: 0,
        about: '',
        date_of_founding: '',
        minimum_order_value: '',
        minimum_order_preparation_time:'',
        veg_non_veg: '',
        gst_percentage: 0,
        is_online: false,
        admin_commission:0,
        location: {
            coordinates: [0, 0],
            type: "Point",
        },
    });

    useEffect(() => {
        if (id) {
            handleRestaurantData();
        }
    }, [id]);

    const handleRestaurantData = async () => {
        try {
            const response = await apiRequest("POST", "/restaurant/get", { restaurant_id: id });
            if (response?.data?.data?.length > 0) {
                const restaurant = response.data.data[0];
                const bankDetails = restaurant.vendor?.bank_detail || {};

                const fetchedData = {
                    name: restaurant.name || '',
                    email: restaurant.email || '',
                    phone: restaurant.phone || '',
                    about: restaurant.about || '',
                    vendor_id: restaurant.vendor_id || '',
                    minimum_order_value: restaurant.minimum_order_value || '',
                    minimum_order_preparation_time: restaurant.minimum_order_preparation_time || '',
                    veg_non_veg: restaurant.veg_non_veg || '',
                    is_online: restaurant.is_online || false,
                    location: restaurant.location || JSON.stringify({ type: "Point", coordinates: [0, 0] }),
                    banner: restaurant.banner || null,  // ✅ Use correct banner field
                    address: restaurant.address || '',
                    bankName: bankDetails.bank_name || '',
                    bankAccountNumber: bankDetails.account_number || '',
                    bankIfsc: bankDetails.ifsc_code || '',
                    gst_percentage: restaurant.gst_percentage || '',
                    admin_commission: restaurant.admin_commission || '',
                    restaurant_charge: restaurant.restaurant_charge || '',
                    timings: restaurant.timings || { is_all_day: false, all_days: {}, specified: [] },
                };

                setFormData(fetchedData);
                setInitialFormData(fetchedData); // ✅ Save the initial state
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
            console.log("Submitted Data:", data);

            const updatedFields = {};

            // Ensure vendor_id and restaurant_id are always present
            updatedFields.vendor_id = data.vendor_id || "";
            updatedFields.restaurant_id = id;

            // Compare with initialFormData and only include changed fields
            Object.keys(data).forEach((key) => {
                if (JSON.stringify(data[key]) !== JSON.stringify(initialFormData?.[key] || "")) {
                    updatedFields[key] = data[key];
                }
            });

            // Remove bank fields if updating "basic-detail"
            if (tab === "basic-detail") {
                const bankFields = [
                    "bankName",
                    "bankAccountNumber",
                    "bankAccountName",
                    "bankBranch",
                    "bankIfsc",
                    "bankSwift",
                    "bankSwiftCode",
                    "bankRoutingNumber"
                ];
                bankFields.forEach(field => delete updatedFields[field]);
            }

            // Create FormData
            const formData = new FormData();

            // Append all updated fields except files
            Object.keys(updatedFields).forEach((key) => {
                if (key === "banner" && updatedFields.banner instanceof File) {
                    console.log("Appending banner:", updatedFields.banner);
                    formData.append("banner", updatedFields.banner);
                } else if (updatedFields[key] !== null && updatedFields[key] !== undefined) {
                    formData.append(key, updatedFields[key]);
                }
            });

            // Debug FormData content
            for (let [key, value] of formData.entries()) {
                console.log(`${key}:`, value);
            }

            // Send API request
            const response = await apiRequest("POST", "/restaurant/update", formData);

            console.log("Response:", response);

            if (response?.statusCode == 200 || response?.status == 201) {
                console.log("Success Toast Triggered"); // Debugging
                toast.success(response?.message || "Restaurant updated successfully");
            } else {
                console.log("Error Toast Triggered"); // Debugging
                toast.error(response?.message || "Something went wrong");
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error(error.message);
        }
    };











    const toCamelCase = (str) => {
        return str
            ?.toLowerCase()
            .split(" ")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };




    return (
        <div className="page">
            <div className="page__header text-center py-4">
                <h2 className="text-xl font-semibold mx-auto">
                    <span className="text-green-500">{toCamelCase(formData?.name)}</span>
                    <button type="button" onClick={() => navigate('/organization/list')} class="text-gray-900 float-start hover:text-white border border-gray-800 hover:bg-gray-900 focus:ring-4 focus:outline-none focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2 dark:border-gray-600 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-800"><i className="mdi mdi-arrow-left"></i>Back</button>
                </h2>
            </div>

            <div className="page__content py-2">
                <div className="page__content__form">
                    <Tabs class="py-8">
                        <TabList className="text-green gap-3 bg-green-100">
                            <Tab>Genral Information</Tab>
                            <Tab>Bank Detail</Tab>
                            <Tab>Timing</Tab>
                            <Tab>Products</Tab>
                            <Tab>Team Member</Tab>
                            <Tab>Order</Tab>
                            {/* <Tab>Request History</Tab> */}
                            {/* <Tab>Documents</Tab> */}
                        </TabList>

                        <TabPanel>
                            <BasicDetail formData={formData} handleInputChange={handleInputChange} handleSubmit={handleSubmit} />
                        </TabPanel>

                        <TabPanel>
                            <BankDetail formData={formData} />
                        </TabPanel>

                        <TabPanel>
                            <TimingForm formData={formData} restaurant_id={id} />
                        </TabPanel>

                        <TabPanel>
                            <div class="pt-4">
                                <Products formData={formData} restaurant_id={id} />
                            </div>
                        </TabPanel>

                        <TabPanel>
                            <TeamListing restaurant_id={id} />
                        </TabPanel>

                        <TabPanel>
                            <OrderListing restaurant_id={id} />
                        </TabPanel>
                        {/* <TabPanel>
                            <RequestHistory restaurant_id={id} />
                        </TabPanel> */}

                    </Tabs>
                </div>
            </div>
        </div>
    );


}
export default EditRestaurantDetail;
