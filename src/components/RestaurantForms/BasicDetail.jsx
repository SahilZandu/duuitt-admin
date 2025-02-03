import { mdiPencil } from '@mdi/js';
import Icon from '@mdi/react';
import React, { useEffect, useState } from 'react';
import Autocomplete from "react-google-autocomplete";
import PlacesAutocomplete from 'react-places-autocomplete';
import { useNavigate } from 'react-router-dom';
import apiRequest from '../../lib/utils/apiInstance';

const BasicDetail = ({ formData, handleInputChange, handleSubmit }) => {
    const [selectedImage, setSelectedImage] = useState(formData?.banner || null);
    const [address, setAddress] = useState(formData.address || "");
    const navigate = useNavigate();
    const handleImageChange = (event) => {
        const files = Array.from(event.target.files); // Convert FileList to an array

        if (files.length > 0) {
            const file = files[0];  // Take the first selected file

            // Set the selected image as base64 for preview (if needed)
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result); // Update the preview image
            };
            reader.readAsDataURL(file); // Read file as base64 for preview

            // Pass the raw file object to parent formData
            handleInputChange({ target: { name: "banner", value: file } });  // Pass file, not base64
        }
    };



    const handleChange = (newAddress) => {
        setAddress(newAddress);
    };

    const handleSelect = async (selectedAddress) => {
        setAddress(selectedAddress);
        handleInputChange({ target: { name: 'address', value: selectedAddress } });

        try {
            const response = await fetch(
                `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
                    selectedAddress
                )}&key=AIzaSyAGYLXByGkajbYglfVPK4k7VJFOFsyS9EA`
            );
            const data = await response.json();

            if (data.results && data.results[0]) {
                const { lat, lng } = data.results[0].geometry.location;

                // Update formData.location with new coordinates
                handleInputChange({
                    target: {
                        name: 'location',
                        value: JSON.stringify({ type: "Point", coordinates: [lng, lat] }),
                    },
                });
            }
        } catch (error) {
            console.error('Error fetching address details:', error);
        }
    };

    useEffect(() => {
        setSelectedImage(formData.banner || null);
    }, [formData.banner]);

    useEffect(() => {
        setAddress(formData.address || "");
    }, [formData]);
    const dataURLtoBlob = (dataurl) => {
        const arr = dataurl.split(",");
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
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
                        <button
                            type="button"
                            onClick={() => navigate('/organization/list')}
                            className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-full shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            Back To Listing
                        </button>
                    </div>
                    <form onSubmit={handleFormSubmit}>
                        <div className="flex justify-center items-center mb-6">
                            <div className="relative w-32 h-32">
                                <img
                                    src={selectedImage || 'https://devserver.foodlemon.com/icons.png'}
                                    alt="User Profile"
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
                                    htmlFor="gst_percentage"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Gst Percentage
                                </label>
                                <input
                                    type="text"
                                    id="gst_percentage"
                                    name="gst_percentage"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                />
                            </div>



                            <div>
                                <label
                                    htmlFor="igst_percentage"
                                    className="block text-sm font-medium text-gray-700"
                                >
                                    Restaurant Charges
                                </label>
                                <input
                                    type="text"
                                    id="igst_percentage"
                                    name="igst_percentage"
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
