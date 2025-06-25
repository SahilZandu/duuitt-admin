import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '@mdi/react';
import { mdiClose, mdiPlus, mdiTrashCan, mdiTag, mdiPercent, mdiCalendar, mdiStore } from '@mdi/js';

import apiRequest from '../../../lib/utils/apiInstance';
import { toast } from 'react-toastify';

const AddEditOffer = ({ isOpen, onClose, handleAddProductSubmit, restaurant_id, vendor_id, coupon }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [dishCategories, setDishCategories] = useState([]);
    const [vendorsData, setVendorsData] = useState([]);
    const [errors, setErrors] = useState({});
    console.log(coupon, 'this is the coupans data')

    const [offerData, setofferData] = useState({
        title: "",
        description: "",
        referral_code: "",
        discount_type: "",
        discount_price: "",
        // expiresAt: "",
        is_vendor_specific: false,
        status: false,
        restaurant_id: restaurant_id || "",
        vendor_id: vendor_id || null,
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

    // Effect to populate form data when editing
    useEffect(() => {
        if (coupon) {
            // Editing mode - populate form with existing coupon data
            setofferData({
                offer_id: coupon._id,
                title: coupon.title || "",
                description: coupon.description || "",
                referral_code: coupon.referral_code || "",
                discount_type: coupon.discount_type || "",
                discount_price: coupon.discount_price || "",
                // expiresAt: coupon.expiresAt || "",
                is_vendor_specific: coupon.is_vendor_specific ?? false,
                status: coupon.status ?? false,
                restaurant_id: coupon.restaurant_id || restaurant_id || "",
                vendor_id: coupon.vendor_id || vendor_id || "",
                usage_conditions: {
                    new_users_only: coupon.usage_conditions?.new_users_only ?? false,
                    min_order_value: coupon.usage_conditions?.min_order_value || "",
                    first_order_of_day: coupon.usage_conditions?.first_order_of_day ?? false,
                    specific_category: coupon.usage_conditions?.specific_category || "",
                    one_time_per_user: coupon.usage_conditions?.one_time_per_user ?? false,
                    time_window_start: coupon.usage_conditions?.time_window_start || "",
                    time_window_end: coupon.usage_conditions?.time_window_end || "",
                    delivery_only: coupon.usage_conditions?.delivery_only ?? false,
                    pickup_only: coupon.usage_conditions?.pickup_only ?? false,
                }
            });
        } else {
            // Adding mode - reset form to initial state
            setofferData({
                title: "",
                description: "",
                referral_code: "",
                discount_type: "",
                discount_price: "",
                // expiresAt: "",
                is_vendor_specific: false,
                status: false,
                restaurant_id: restaurant_id || "",
                vendor_id: vendor_id || null,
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
        }
    }, [coupon, restaurant_id, vendor_id]);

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
        } else if (/\s/.test(offerData.referral_code)) {
            newErrors.referral_code = "Referral code should not contain spaces";
        }

        if (!offerData.discount_type) newErrors.discount_type = "Discount type is required";
        // if (!offerData.discount_price.trim()) newErrors.discount_price = "Discount value is required";
        // if (!offerData.expiresAt) newErrors.expiresAt = "Expire is required";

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

        // if (!validateForm()) {
        //     toast.error("Please fix the errors before submitting.");
        //     return;
        // }

        // Log the final data before submission to verify vendor_id is included
        console.log("Submitting data:", offerData);

        try {
            let response = null;

            if (offerData.offer_id) {
                response = await apiRequest('POST', '/offers/update', offerData);
            } else {
                response = await apiRequest('POST', '/offers', offerData);
            }

            console.log("API Response:", response);

            if (response?.data?.status === 'success' || response?.data?.statusCode === 200) {
                toast.success(response.data.message ?? "Offer updated successfully!");
                onClose();
            } else {
                toast.error(response?.data?.message ?? "Failed to update offer.");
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
                    {coupon ? 'Edit Coupon' : 'Add Coupon'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Basic Information Section */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <Icon path={mdiTag} size={0.8} className="text-blue-600" />
                            <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Coupon Name</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={offerData.title}
                                    onChange={handleChange}
                                    placeholder="Enter coupon name..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                                {errors.title && <p className="text-red-500 text-sm flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                    {errors.title}
                                </p>}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    value={offerData.description}
                                    onChange={handleChange}
                                    placeholder="Brief description of the offer..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                                {errors.description && <p className="text-red-500 text-sm flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                    {errors.description}
                                </p>}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Referral Code</label>
                                <input
                                    type="text"
                                    name="referral_code"
                                    value={offerData.referral_code}
                                    onChange={handleChange}
                                    placeholder="e.g., SAVE20NOW"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 font-mono"
                                />
                                {errors.referral_code && <p className="text-red-500 text-sm flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                    {errors.referral_code}
                                </p>}
                            </div>

                            {/* <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">Expiry Date & Time</label>
                                    <div className="relative">
                                        <input
                                            type="datetime-local"
                                            name="expiresAt"
                                            value={offerData.expiresAt}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        />
                                        <Icon path={mdiCalendar} size={0.8} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    </div>
                                    {errors.expiresAt && <p className="text-red-500 text-sm flex items-center gap-1">
                                        <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                        {errors.expiresAt}
                                    </p>}
                                </div> */}
                        </div>
                    </div>

                    {/* Discount Settings Section */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <Icon path={mdiPercent} size={0.8} className="text-green-600" />
                            <h3 className="text-lg font-semibold text-gray-800">Discount Settings</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Discount Type</label>
                                <select
                                    name="discount_type"
                                    value={offerData.discount_type}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                                >
                                    <option value="">Select discount type</option>
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="price">Fixed Amount (₹)</option>
                                </select>
                                {errors.discount_type && <p className="text-red-500 text-sm flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                    {errors.discount_type}
                                </p>}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Discount Value {offerData.discount_type === 'percentage' ? '(%)' : '(₹)'}
                                </label>
                                <input
                                    type="number"
                                    name="discount_price"
                                    value={offerData.discount_price}
                                    onChange={handleChange}
                                    placeholder={offerData.discount_type === 'percentage' ? '20' : '500'}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                                {errors.discount_price && <p className="text-red-500 text-sm flex items-center gap-1">
                                    <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                    {errors.discount_price}
                                </p>}
                            </div>
                        </div>
                    </div>

                    {/* Vendor & Status Settings */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <Icon path={mdiStore} size={0.8} className="text-purple-600" />
                            <h3 className="text-lg font-semibold text-gray-800">Vendor & Status Settings</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <h4 className="font-semibold text-gray-800">Vendor Specific</h4>
                                        <p className="text-sm text-gray-600">Limit this coupon to a specific vendor</p>
                                    </div>
                                    <div
                                        className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${offerData.is_vendor_specific ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-gray-300"
                                            }`}
                                        onClick={() => setofferData({ ...offerData, is_vendor_specific: !offerData.is_vendor_specific })}
                                    >
                                        <div
                                            className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-all duration-300 ${offerData.is_vendor_specific ? "translate-x-8" : "translate-x-0"
                                                }`}
                                        ></div>
                                    </div>
                                </div>

                                {offerData.is_vendor_specific && (
                                    <div className="space-y-2">
                                        <label className="block text-sm font-semibold text-gray-700">Select Vendor</label>
                                        <select
                                            name="vendor_id"
                                            value={offerData.vendor_id}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                                        >
                                            <option value="">Choose a vendor</option>
                                            {vendorsData.map((vendor) => (
                                                <option key={vendor._id} value={vendor._id}>
                                                    {vendor.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.vendor_id && <p className="text-red-500 text-sm flex items-center gap-1">
                                            <span className="w-1 h-1 bg-red-500 rounded-full"></span>
                                            {errors.vendor_id}
                                        </p>}
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                <div>
                                    <h4 className="font-semibold text-gray-800">Coupon Status</h4>
                                    <p className="text-sm text-gray-600">Enable or disable this coupon</p>
                                </div>
                                <div
                                    className={`w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${offerData.status ? "bg-gradient-to-r from-green-500 to-emerald-500" : "bg-gray-300"
                                        }`}
                                    onClick={() => setofferData({ ...offerData, status: !offerData.status })}
                                >
                                    <div
                                        className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-all duration-300 ${offerData.status ? "translate-x-8" : "translate-x-0"
                                            }`}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Usage Conditions Section */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
                            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                            <h3 className="text-lg font-semibold text-gray-800">Usage Conditions</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Checkboxes */}
                            <div className="space-y-4">
                                {[
                                    { key: 'new_users_only', label: 'New Users Only', desc: 'Only for first-time customers' },
                                    { key: 'first_order_of_day', label: 'First Order of Day', desc: 'One use per day per user' },
                                    { key: 'one_time_per_user', label: 'One-Time Use', desc: 'Single use per customer' },
                                    { key: 'delivery_only', label: 'Delivery Only', desc: 'Valid for delivery orders' },
                                    { key: 'pickup_only', label: 'Pickup Only', desc: 'Valid for pickup orders' }
                                ].map((condition) => (
                                    <div key={condition.key} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                                        <input
                                            type="checkbox"
                                            checked={offerData.usage_conditions[condition.key]}
                                            onChange={() =>
                                                setofferData(prev => ({
                                                    ...prev,
                                                    usage_conditions: {
                                                        ...prev.usage_conditions,
                                                        [condition.key]: !prev.usage_conditions[condition.key]
                                                    }
                                                }))
                                            }
                                            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                        <div>
                                            <label className="font-medium text-gray-800">{condition.label}</label>
                                            <p className="text-sm text-gray-600">{condition.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Additional Fields */}
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">Minimum Order Value (₹)</label>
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
                                        placeholder="e.g., 500"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">Specific Category</label>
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                                    >
                                        <option value="">All categories</option>
                                        {dishCategories.map((cat) => (
                                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">Valid From</label>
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700">Valid Until</label>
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {coupon ? "Update Coupon" : "Create Coupon"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEditOffer;