import { mdiPencil } from '@mdi/js';
import Icon from '@mdi/react';
import React, { useEffect, useState } from 'react';
import Autocomplete from "react-google-autocomplete";
import PlacesAutocomplete from 'react-places-autocomplete';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../lib/utils/apiInstance';

const BasicDetail = ({ formData, handleInputChange, handleSubmit }) => {
    console.log(formData, 'this is the form data for restarurent ')
    const navigate = useNavigate();
    const baseURL = import.meta.env.VITE_BACKEND_BASE_URL;
    const [selectedImage, setSelectedImage] = useState(null);
    const [address, setAddress] = useState(formData?.address || "");

    useEffect(() => {
        if (formData?.banner && typeof formData.banner === "string") {
            setSelectedImage(
                formData.banner.startsWith("http")
                    ? formData.banner
                    : `${baseURL}${formData.banner}`
            );
        } else if (!selectedImage) {
            setSelectedImage("https://devserver.foodlemon.com/icons.png");
        }
    }, [formData.banner]);

    const handleImageChange = (event) => {
        const file = event.target.files[0];

        if (file) {
            // Preview the image as base64
            const reader = new FileReader();
            reader.onload = () => setSelectedImage(reader.result);
            reader.readAsDataURL(file);

            // Update formData with the file object
            handleInputChange({ target: { name: "banner", value: file } });
        }
    };


    useEffect(() => {
        setAddress(formData?.address || "");
    }, [formData.address]);

    // const handleImageChange = (event) => {
    //     const file = event.target.files[0]; // Get the first file

    //     if (file) {
    //         // Preview the image as base64
    //         const reader = new FileReader();
    //         reader.onload = () => setSelectedImage(reader.result);
    //         reader.readAsDataURL(file);

    //         // Pass the raw file object to formData
    //         handleInputChange({ target: { name: "banner", value: file } });
    //     }
    // };

    const handleChange = (newAddress) => {
        setAddress(newAddress);
    };

    const handleSelect = async (selectedAddress) => {
        setAddress(selectedAddress);
        handleInputChange({ target: { name: "address", value: selectedAddress } });

        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
                    selectedAddress
                )}&key=AIzaSyAGYLXByGkajbYglfVPK4k7VJFOFsyS9EA`
            );
            const data = await response.json();

            if (data.results?.[0]) {
                const { lat, lng } = data.results[0].geometry.location;

                handleInputChange({
                    target: {
                        name: "location",
                        value: JSON.stringify({ type: "Point", coordinates: [lng, lat] }),
                    },
                });
            }
        } catch (error) {
            console.error("Error fetching address details:", error);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        handleSubmit("basic-detail", formData);
    };


    return (
        <>
            <div>
                <div className="w-full p-6 bg-white rounded-lg shadow-md">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-lg font-semibold">Basic Information</h1>
                    </div>
                    <form onSubmit={handleFormSubmit}>
                        <div className="flex justify-center items-center mb-6">
                            <div className="relative w-32 h-32">
                                <img
                                    src={selectedImage}
                                    alt="User Profile"
                                    crossOrigin='annonymous'
                                    className="w-full h-full rounded-full object-cover"
                                />
                                <input
                                    type="file"
                                    name="banner"
                                    id="image-upload"
                                    accept="image/*"
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    onChange={handleImageChange}
                                />
                                <label
                                    htmlFor="image-upload"
                                    className="absolute bottom-0 right-0 bg-green-500 flex items-center justify-center text-white p-1 cursor-pointer rounded-full"
                                >
                                    <Icon path={mdiPencil} size={1} color="white" />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                            <div>
                                <label
                                    htmlFor="name"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Organization
                                </label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData?.name || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                            {/* Contact Number */}
                            <div>
                                <label
                                    htmlFor="mobile"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Contact Number
                                </label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData?.phone || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    pattern="\d{10}"
                                    title="Please enter exactly 10 digits"
                                />
                            </div>

                            {/* Email Address */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData?.email || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                        </div>

                        {/* Description */}
                        <div>
                            <label
                                htmlFor="description"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Description
                            </label>
                            <input
                                type="text"
                                id="about"
                                name="about"
                                value={formData?.about || ''}
                                onChange={handleInputChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            />
                        </div>

                        {/* Address Autocomplete */}
                        <div className='pt-4'>
                            <label
                                htmlFor="address"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Address
                            </label>
                            <PlacesAutocomplete
                                value={address}
                                onChange={handleChange}
                                onSelect={handleSelect}
                            >
                                {({ getInputProps, suggestions, getSuggestionItemProps, loading }) => (
                                    <div>
                                        <input
                                            {...getInputProps({
                                                placeholder: 'Search for an address...',
                                                className: 'mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md',
                                            })}
                                        />
                                        <div className="autocomplete-dropdown">
                                            {loading && <div>Loading...</div>}
                                            {suggestions.map((suggestion, index) => {
                                                const className = suggestion.active
                                                    ? 'suggestion-item--active'
                                                    : 'suggestion-item';
                                                return (
                                                    <div
                                                        key={index}
                                                        {...getSuggestionItemProps(suggestion, {
                                                            className,
                                                            style: {
                                                                backgroundColor: suggestion.active ? '#fafafa' : '#ffffff',
                                                                cursor: 'pointer',
                                                            },
                                                        })}
                                                    >
                                                        {suggestion.description}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </PlacesAutocomplete>
                        </div>
                        <h1 className="text-left text-lg font-semibold mb-6 mt-4"> User Denied Geolocation
                        </h1>
                        <div className="row grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                            <div>
                                <label
                                    htmlFor="minimum_order_value"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Minimum Order Price
                                </label>
                                <input
                                    type="text"
                                    id="minimum_order_value"
                                    name="minimum_order_value"
                                    value={formData?.minimum_order_value || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="minimum_order_preparation_time"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Minimum Order Prepration Time
                                </label>
                                <input
                                    type="text"
                                    id="minimum_order_preparation_time"
                                    name="minimum_order_preparation_time"
                                    value={formData?.minimum_order_preparation_time || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="gst_percentage"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Gst Percentage
                                </label>
                                <input
                                    type="text"
                                    id="gst_percentage"
                                    name="gst_percentage"
                                    value={formData?.gst_percentage || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>



                            <div>
                                <label
                                    htmlFor="restaurant_charge"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Restaurant Charges
                                </label>
                                <input
                                    type="number"
                                    id="restaurant_charge"
                                    name="restaurant_charge"
                                    value={formData?.restaurant_charge || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="admin_commission"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Admin Commission
                                </label>
                                <input
                                    type="number"
                                    id="admin_commission"
                                    name="admin_commission"
                                    value={formData?.admin_commission || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="veg_nonveg"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Veg / Non-Veg
                                </label>
                                <select
                                    id="veg_nonveg"
                                    name="veg_non_veg"
                                    value={formData?.veg_non_veg || ''}
                                    onChange={handleInputChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                >
                                    <option value="">Select</option>
                                    <option value="veg">Veg</option>
                                    <option value="non-veg">Non-Veg</option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="is_online"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Inactive/Active Organization
                                </label>
                                <div className="flex items-center mt-4 gap-[10px]">
                                    <div
                                        onClick={() => handleInputChange({ target: { name: 'is_online', value: !formData.is_online } })}
                                        className={`w-12 h-6 flex items-center bg-gray-300 rounded-full p-1 cursor-pointer ${formData.is_online ? "bg-green-500" : "bg-red-500"
                                            }`}
                                    >
                                        <div
                                            className={`w-4 h-4 bg-white rounded-full shadow-md transform duration-300 ${formData.is_online ? "translate-x-6" : ""
                                                }`}
                                        ></div>
                                    </div>
                                    <span>{formData.is_online ? "Open" : "Closed"}</span>
                                </div>
                            </div>

                            <div className="items-right text-center mt-6">
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-green-600 text-white font-semibold rounded-full shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
};

export default BasicDetail;
