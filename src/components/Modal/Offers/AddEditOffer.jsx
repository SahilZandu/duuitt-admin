import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiClose, mdiPlus, mdiTrashCan } from '@mdi/js';
import apiRequest from '../../../lib/utils/apiInstance';
import { toast } from 'react-toastify';

const AddEditOffer = ({ isOpen, onClose, handleAddProductSubmit, restaurant_id,
    vendor_id, editData }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [dishCategories, setDishCategories] = useState([]);
    const [vendorsData, setVendorsData] = useState([]);

    const [errors, setErrors] = useState({});

    const [offerData, setofferData] = useState({
        title: "",
        description: "",
        referral_code: "",
        discount_type: "",
        discount_price: "",
        expiresAt: "",
        is_vendor_specific: false,
        status: false,
        restaurant_id: restaurant_id || "",
        vendor_id: vendor_id || "",
        usage_conditions: {
            new_users_only: false,
            min_order_value: "",
            first_order_of_day: false,
            specific_category: "",
            one_time_per_user: false,
            time_window_start: "",
            time_window_end: "",
            delivery_only: false,
            pickup_only: false,
        }
    });

    useEffect(() => {
        if (editData) {
            setofferData({
                title: editData.title || "",
                description: editData.description || "",
                referral_code: editData.referral_code || "",
                discount_type: editData.discount_type || "",
                discount_price: editData.discount_price || "",
                expiresAt: editData.expiresAt || "",
                is_vendor_specific: editData.is_vendor_specific ?? false,
                status: editData.status ?? false,
                restaurant_id: restaurant_id || "",
                vendor_id: editData.vendor_id || vendor_id || ""
            });
        }
    }, [editData, restaurant_id, vendor_id]);

    // This useEffect is redundant since we're already setting these in the initial state
    // and in the editData effect. We can remove it.
    /*
    useEffect(() => {
        setofferData((prevData) => ({
            ...prevData,
            restaurant_id,
            vendor_id
        }));
    }, [restaurant_id, vendor_id])
    */

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categoriesResponse, vendorsResponse] = await Promise.all([
                    apiRequest('GET', '/dish-category/all'),
                    apiRequest('GET', '/vendor/all')
                ]);

                const categories = categoriesResponse.data?.data || [];
                const vendors = vendorsResponse.data?.data || [];

                if (!Array.isArray(categories) || !Array.isArray(vendors)) {
                    throw new Error("Invalid data format received from API");
                }

                setDishCategories(categories);
                setVendorsData(vendors);
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        };

        fetchData();
    }, []);

    const validateForm = () => {
        let newErrors = {};

        if (!offerData.title.trim()) newErrors.title = "Title is required";
        if (!offerData.description.trim()) newErrors.description = "Description is required";
        if (!offerData.referral_code.trim()) {
            newErrors.referral_code = "Referral code is required";
        } else if (offerData.referral_code.length < 6 || offerData.referral_code.length > 12) {
            newErrors.referral_code = "Referral code must be between 6 to 12 characters long";
        } else if (!/[A-Za-z]/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code must contain at least one letter";
        } else if (!/\d/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code must contain at least one number";
        } else if (/\s/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code should not contain spaces";
        }

        if (!offerData.discount_type) newErrors.discount_type = "Discount type is required";
        if (!offerData.discount_price.trim()) newErrors.discount_price = "Discount value is required";
        if (!offerData.expiresAt) newErrors.expiresAt = "Expire is required";

        // Add validation for vendor_id when is_vendor_specific is true
        if (offerData.is_vendor_specific && !offerData.vendor_id) {
            newErrors.vendor_id = "Vendor selection is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setofferData(prevData => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Please fix the errors before submitting.");
            return;
        }

        // Log the final data before submission to verify vendor_id is included
        console.log("Submitting data:", offerData);

        try {
            const response = await apiRequest('POST', '/offers', offerData);
            if (response.success) {
                toast.success("Offer updated successfully!");
                onClose();
            } else {
                toast.error("Failed to update offer.");
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error('Something went wrong, please try again later.');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-xl font-semibold mb-4">
                    Add Coupon
                </h2>

                <form onSubmit={handleSubmit}>
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-5">
                        <div>
                            <label className="block py-1 text-sm font-semibold">Name</label>
                            <input
                                type="text"
                                name="title"
                                value={offerData.title}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                            {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Description</label>
                            <input
                                type="text"
                                name="description"
                                value={offerData.description}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                            {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Referral Code</label>
                            <input
                                type="text"
                                name="referral_code"
                                value={offerData.referral_code}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                            {errors.referral_code && <p className="text-red-500 text-sm">{errors.referral_code}</p>}
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Discount Type</label>
                            <select
                                name="discount_type"
                                value={offerData.discount_type}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            >
                                <option value="">Select Type</option>
                                <option value="percentage">Percentage</option>
                                <option value="price">Amount</option>
                            </select>
                            {errors.discount_type && <p className="text-red-500 text-sm">{errors.discount_type}</p>}
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Discount Value</label>
                            <input
                                type="number"
                                name="discount_price"
                                value={offerData.discount_price}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                            {errors.discount_price && <p className="text-red-500 text-sm">{errors.discount_price}</p>}
                        </div>
                        <div>
                            <label className="block py-1 text-sm font-semibold">Coupon End Date/Time</label>
                            <input
                                type="datetime-local"
                                name="expiresAt"
                                value={offerData.expiresAt}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                            />
                            {errors.expiresAt && <p className="text-red-500 text-sm">{errors.expiresAt}</p>}
                        </div>
                        <div className="flex flex-col">
                            <label
                                htmlFor="is_vendor_specific"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Is Vendor Specific
                            </label>
                            <div className="flex items-center mt-4 gap-[10px]">
                                <div
                                    className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${offerData.is_vendor_specific ? "bg-green-500" : "bg-gray-300"}`}
                                    onClick={() => setofferData({ ...offerData, is_vendor_specific: !offerData.is_vendor_specific })}
                                >
                                    <div
                                        className={`w-6 h-6 bg-white rounded-full shadow-md transform duration-300 ${offerData.is_vendor_specific ? "translate-x-8" : "translate-x-0"}`}
                                    ></div>
                                </div>
                            </div>
                        </div>
                        {offerData.is_vendor_specific && (
                            <div>
                                <label className="block py-1 text-sm font-semibold">Select Vendor</label>
                                <select
                                    name="vendor_id"
                                    value={offerData.vendor_id}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                                >
                                    <option value="">Select Vendor</option>
                                    {vendorsData.map((vendor) => (
                                        <option key={vendor._id} value={vendor._id}>
                                            {vendor.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.vendor_id && <p className="text-red-500 text-sm">{errors.vendor_id}</p>}
                            </div>
                        )}
                        <div className="flex flex-col">
                            <label
                                htmlFor="status"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Inactive/Active
                            </label>
                            <div className="flex items-center mt-4 gap-[10px]">
                                <div
                                    className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${offerData.status ? "bg-green-500" : "bg-gray-300"}`}
                                    onClick={() => setofferData({ ...offerData, status: !offerData.status })}
                                >
                                    <div
                                        className={`w-6 h-6 bg-white rounded-full shadow-md transform duration-300 ${offerData.status ? "translate-x-8" : "translate-x-0"}`}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <h3 className="text-md font-semibold col-span-2">Coupon Use Conditions</h3>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={offerData.usage_conditions.new_users_only}
                            onChange={() =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        new_users_only: !prev.usage_conditions.new_users_only
                                    }
                                }))
                            }
                        />
                        <label>New Users Only</label>
                    </div>

                    <div>
                        <label className="block py-1 text-sm font-semibold">Min Order Value (₹)</label>
                        <input
                            type="number"
                            value={offerData.usage_conditions.min_order_value}
                            onChange={(e) =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        min_order_value: e.target.value
                                    }
                                }))
                            }
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={offerData.usage_conditions.first_order_of_day}
                            onChange={() =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        first_order_of_day: !prev.usage_conditions.first_order_of_day
                                    }
                                }))
                            }
                        />
                        <label>First Order of the Day</label>
                    </div>

                    <div>
                        <label className="block py-1 text-sm font-semibold">Specific Category</label>
                        <select
                            value={offerData.usage_conditions.specific_category}
                            onChange={(e) =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        specific_category: e.target.value
                                    }
                                }))
                            }
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        >
                            <option value="">None</option>
                            {dishCategories.map((cat) => (
                                <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={offerData.usage_conditions.one_time_per_user}
                            onChange={() =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        one_time_per_user: !prev.usage_conditions.one_time_per_user
                                    }
                                }))
                            }
                        />
                        <label>One-Time Use Per User</label>
                    </div>

                    <div>
                        <label className="block py-1 text-sm font-semibold">Valid From (Time Window)</label>
                        <input
                            type="datetime-local"
                            value={offerData.usage_conditions.time_window_start}
                            onChange={(e) =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        time_window_start: e.target.value
                                    }
                                }))
                            }
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        />
                    </div>

                    <div>
                        <label className="block py-1 text-sm font-semibold">Valid Until</label>
                        <input
                            type="datetime-local"
                            value={offerData.usage_conditions.time_window_end}
                            onChange={(e) =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        time_window_end: e.target.value
                                    }
                                }))
                            }
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={offerData.usage_conditions.delivery_only}
                            onChange={() =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        delivery_only: !prev.usage_conditions.delivery_only
                                    }
                                }))
                            }
                        />
                        <label>Delivery Only</label>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={offerData.usage_conditions.pickup_only}
                            onChange={() =>
                                setofferData(prev => ({
                                    ...prev,
                                    usage_conditions: {
                                        ...prev.usage_conditions,
                                        pickup_only: !prev.usage_conditions.pickup_only
                                    }
                                }))
                            }
                        />
                        <label>Pickup Only</label>
                    </div>


                    <button
                        type="submit"
                        className="mt-6 mb-4 px-4 float-end bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition"
                    >
                        {editData ? "Update Coupon" : "Add Coupon"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AddEditOffer;