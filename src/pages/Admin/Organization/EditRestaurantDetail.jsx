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
const EditRestaurantDetail = () => {
    const navigate = useNavigate();
    const id = useParams()?._id;
    const [initialFormData, setInitialFormData] = useState(null);
    const [formData, setFormData] = useState({
        banner: [],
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
        about: '',
        date_of_founding: '',
        minimum_order_value: '',
        veg_non_veg: '',
        is_online: false,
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
                const vendor = restaurant?.vendor || {};
                const bankDetails = restaurant.vendor?.bank_detail || {};


                setFormData((prevState) => ({
                    ...prevState, // Retain previous state
                    name: restaurant.name || '',
                    email: restaurant.email || '',
                    phone: restaurant.phone || '',
                    about: restaurant.about || '',
                    vendor_id: restaurant.vendor_id || '',
                    minimum_order_value: restaurant.minimum_order_value || '',
                    veg_non_veg: restaurant.veg_non_veg || '',
                    is_online: restaurant.is_online || false,
                    location: restaurant.location || JSON.stringify({ type: "Point", coordinates: [0, 0] }),
                    banner: restaurant.assets?.[0] || null,
                    address: restaurant.address || '',
                    bankName: bankDetails.bank_name || '',
                    bankAccountNumber: bankDetails.account_number || '',
                    bankIfsc: bankDetails.ifsc_code || '',
                }));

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
            const updatedFields = {};

            // Compare formData with initialFormData to find changes
            Object.keys(data).forEach((key) => {
                if (JSON.stringify(data[key]) !== JSON.stringify(initialFormData[key])) {
                    updatedFields[key] = data[key];
                }
            });

            // If location is in the updated fields, stringify it
            if (updatedFields.location && typeof updatedFields.location === "object") {
                updatedFields.location = JSON.stringify(updatedFields.location);
            }

            // Create FormData object to handle file upload
            const formData = new FormData();
            formData.append("restaurant_id", id);

            Object.keys(updatedFields).forEach((key) => {
                if (key === "banner" && updatedFields.banner instanceof File) {
                    formData.append("banner", updatedFields.banner);
                } else {
                    formData.append(key, updatedFields[key]);
                }
            });

            // Send FormData instead of JSON
            const response = await apiRequest("POST", "/restaurant/update", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            console.log(response, "this is the response");

            if (response?.statusCode === 200) {
                toast.success(response?.data?.message);
            } else {
                toast.error(response.message);
            }
        } catch (error) {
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
                <h2 className="text-xl font-semibold">
                    <span className="text-green-500">{toCamelCase(formData?.name)}</span>
                    <button
                        type="button"
                        onClick={() => navigate('/organization/list')}
                        className="px-4 py-1 bg-gray-500 text-white float-end font-semibold rounded-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <i className="mdi mdi-arrow-left"></i>
                        Back
                    </button>
                </h2>
            </div>

            <div className="page__content">
                <div className="page__content__form">
                    <Tabs class="py-4">
                        <TabList className="text-green gap-3 bg-gray-200">
                            <Tab>Genral Information</Tab>
                            <Tab>Bank Detail</Tab>
                            <Tab>Timing</Tab>
                            <Tab>Products</Tab>
                            <Tab>Team Member</Tab>
                            <Tab>Order</Tab>
                            <Tab>Request History</Tab>
                            <Tab>Documents</Tab>
                        </TabList>

                        <TabPanel>
                            <BasicDetail formData={formData} handleInputChange={handleInputChange} handleSubmit={handleSubmit} />
                        </TabPanel>

                        <TabPanel>
                            <BankDetail formData={formData} />
                        </TabPanel>

                        <TabPanel>
                            <TimingForm formData={formData} handleInputChange={handleInputChange} handleSubmit={handleSubmit} />
                        </TabPanel>

                        <TabPanel>
                            <div class="pt-4">
                                <Products formData={formData} restaurant_id={id} />
                            </div>
                        </TabPanel>

                        <TabPanel>
                            <div>
                                <h3>Hours of Operation</h3>
                                <input
                                    type="text"
                                    name="hours"
                                    placeholder="Hours"
                                    value={formData.hours}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </TabPanel>

                        <TabPanel>
                            <div>
                                <h3>Photos</h3>
                                <input
                                    type="file"
                                    name="photos"
                                    onChange={handleInputChange}
                                />
                            </div>
                        </TabPanel>

                    </Tabs>
                </div>
            </div>
        </div>
    );


}
export default EditRestaurantDetail;
