import { mdiPencil, mdiClose } from '@mdi/js';
import Icon from '@mdi/react';
import { useState, useEffect } from 'react';
import apiRequest from '../../../lib/utils/apiInstance';
import Images from '../../../assets/Images/images.png';

const CategoryModal = ({ isOpen, onClose, onSave, category, cuisines }) => {
    const [name, setName] = useState('');
    const [dish_category_id, setdish_category_id] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCuisine, setSelectedCuisine] = useState('');
    const [categoryType, setCategoryType] = useState('');
    const [image, setImage] = useState(null);  // To hold the selected image file
    const [imagePreview, setImagePreview] = useState('');  // To show the image preview

    const [errors, setErrors] = useState({
        name: '',
        description: '',
        categoryType: '',
    });

    useEffect(() => {
        if (category) {
            setdish_category_id(category._id);
            setName(category.name);
            setDescription(category.description || '');
            if (category.image) {
                setImagePreview(`https://duuitt.hashsoftware.com//${category.image}`);
            } else {
                setImagePreview('');
            }
        } else {
            setName('');
            setDescription('');
            setImage(null);
            setImagePreview('');
        }
    }, [category]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
        const previewUrl = URL.createObjectURL(file);  // Create a preview URL for the selected image
        setImagePreview(previewUrl);
    };

    const validateForm = () => {
        const newErrors = {};

        // Check if name is empty or contains only spaces
        if (!name.trim()) {
            newErrors.name = 'Category name is required.';
        }

        // Check if description is empty or contains only spaces
        if (!description.trim()) {
            newErrors.description = 'Description is required.';
        }

        // Check if categoryType is empty or contains only spaces
        if (!categoryType.trim()) {
            newErrors.categoryType = 'Category type is required.';
        }

        setErrors(newErrors);

        // Return true if there are no errors
        return Object.keys(newErrors).length === 0;
    };


    const handleSave = async () => {
        // Validate form before saving
        if (!validateForm()) return; // Prevent submission if validation fails

        const formData = new FormData();
        formData.append('name', name);
        formData.append('description', description);
        formData.append('position', '1');
        if (dish_category_id) {
            formData.append('dish_category_id', dish_category_id);
        }

        if (image) {
            formData.append('image', image);
        }

        try {
            let response;

            if (dish_category_id) {
                // If updating, POST to update the category
                response = await apiRequest('POST', '/dish-category/update', formData);
            } else {
                // If creating a new category, POST to create it
                response = await apiRequest('POST', '/dish-category', formData);
            }

            if (response.data) {
                onSave(response.data);
            }
        } catch (error) {
            console.error('Error during API request:', error);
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

                <h2 className="text-xl font-semibold mb-4">{category ? 'Edit Category' : 'Add Category'}</h2>

                {/* Image Upload */}
                <div className="flex justify-left mb-6">
                    <div className="relative w-32 h-32">
                        <img
                            src={imagePreview || Images}
                            alt="Category"
                            crossorigin="anonymous"
                            className="w-full h-full rounded-full object-cover"
                        />
                        <input
                            type="file"
                            name="banner"
                            id="image-upload"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={handleImageChange} // Handle image change
                        />
                        <label
                            htmlFor="image-upload"
                            className="absolute bottom-0 right-0 bg-green-500 flex items-center justify-center text-white p-1 cursor-pointer rounded-full"
                        >
                            <Icon path={mdiPencil} size={1} color="white" />
                        </label>
                    </div>
                </div>

                {/* Form Fields */}
                <div className="">
                    <div className="mb-4">
                        <label htmlFor="name" className="block py-1 text-sm font-semibold">Category Name</label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={`w-full p-2 border border-gray-300 rounded-md ${errors.name ? 'border-red-500' : ''}`}
                            placeholder="Enter category name"
                        />
                        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                    </div>
                    <div className="mb-4">
                        <label htmlFor="description" className="block py-1 text-sm font-semibold">Description</label>
                        <textarea
                            id="description"
                            rows={5}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className={`w-full p-2 border border-gray-300 rounded-md ${errors.description ? 'border-red-500' : ''}`}
                            placeholder="Enter description"
                        />
                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                    </div>

                    {/* Cuisine Dropdown */}
                    <div className="mb-4">
                        <label htmlFor="cuisine" className="block py-1 text-sm font-semibold">Select Cuisine</label>
                        <select
                            id="cuisine"
                            value={selectedCuisine}
                            onChange={(e) => setSelectedCuisine(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md"
                        >
                            <option value="">Select Cuisine</option>
                            {cuisines?.map((cuisine) => (
                                <option key={cuisine.id} value={cuisine.id}>
                                    {cuisine.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Category Type Dropdown */}
                    <div className="mb-4">
                        <label htmlFor="categoryType" className="block py-1 text-sm font-semibold">Select Category Type</label>
                        <select
                            id="categoryType"
                            value={categoryType}
                            onChange={(e) => setCategoryType(e.target.value)}
                            className={`w-full p-2 border border-gray-300 rounded-md ${errors.categoryType ? 'border-red-500' : ''}`}
                        >
                            <option value="">Select Category Type</option>
                            <option value="veg">Vegetarian</option>
                            <option value="non-veg">Non-Vegetarian</option>
                        </select>
                        {errors.categoryType && <p className="text-red-500 text-sm mt-1">{errors.categoryType}</p>}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end">
                    <button onClick={onClose} className="mr-4 px-4 py-2 bg-gray-500 text-white rounded-md">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-green-600 text-white rounded-md">{category ? 'Save Changes' : 'Add Category'}</button>
                </div>
            </div>
        </div>
    );
};

export default CategoryModal;
