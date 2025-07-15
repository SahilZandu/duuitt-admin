import React, { useState, useEffect } from 'react';
import Icon from '@mdi/react';
import { mdiClose } from '@mdi/js';
import Button from '@/components/Button/Button';
import apiRequest from '@/lib/utils/apiInstance';

const BannerModal = ({ isOpen, onClose, onSubmit }) => {
    const [restaurantId, setRestaurantId] = useState('');
    const [title, setTitle] = useState('');
    const [files, setFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [restaurants, setRestaurants] = useState([]);

    // Fetch restaurants on open
    useEffect(() => {
        if (isOpen) {
            fetchRestaurants();
        }
    }, [isOpen]);

    const fetchRestaurants = async () => {
        try {
            const response = await apiRequest('POST', '/restaurant/all');
            setRestaurants(response?.data?.data || []);
        } catch (err) {
            console.error('Failed to fetch restaurants', err);
        }
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles(selectedFiles);
        const previews = selectedFiles.map((file) => URL.createObjectURL(file));
        setImagePreviews(previews);
    };

    const handleSubmit = async () => {
        if (!restaurantId || !title || files.length === 0) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('restaurant_id', restaurantId);
        formData.append('title', title);
        files.forEach((file) => formData.append('banner_images', file));

        try {
            await onSubmit(formData);
            onClose();
            setRestaurantId('');
            setTitle('');
            setFiles([]);
            setImagePreviews([]);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-[999] px-4">
            <div className="bg-white p-6 rounded-lg w-full max-w-[767px] relative max-h-[80vh] overflow-y-auto">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                >
                    <Icon path={mdiClose} size={1} />
                </button>

                <h2 className="text-xl font-semibold mb-4">Add New Banner</h2>

                <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Select Restaurant</label>
                    <div className="relative">
                        <select
                            value={restaurantId}
                            onChange={(e) => setRestaurantId(e.target.value)}
                            className="w-full border border-gray-300 px-3 py-2 rounded mt-1 appearance-none h-[40px] overflow-y-auto"
                            size={1} // Force dropdown style
                        >
                            <option value="">-- Select Restaurant --</option>
                            {restaurants.map((restaurant) => (
                                <option key={restaurant._id} value={restaurant._id}>
                                    {restaurant.name}
                                </option>
                            ))}
                        </select>
                        {/* Optional: add down arrow */}
                        <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
                            <svg
                                className="w-4 h-4 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>



                {/* Title */}
                <div className="mb-4">
                    <label className="block text-sm font-medium">Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full border border-gray-300 px-3 py-2 rounded mt-1"
                        placeholder="Enter banner title"
                    />
                </div>

                {/* Image Upload + Preview */}
                <div className="mb-6">
                    <label className="block text-sm font-medium mb-2">Banner Images</label>
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileChange}
                        className="mb-2"
                    />
                    <div className="flex gap-3 flex-wrap">
                        {imagePreviews.map((preview, index) => (
                            <img
                                key={index}
                                src={preview}
                                alt={`preview-${index}`}
                                className="w-24 h-24 object-cover rounded"
                            />
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                    <Button
                        onClick={onClose}
                        className="bg-gray-300 hover:bg-gray-400 text-black px-4 py-2 rounded"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default BannerModal;
