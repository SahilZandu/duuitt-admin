import React, { useState } from 'react';

const UserProfile = () => {
    const [formData, setFormData] = useState({
        name: 'Duuitt',
        birth: '2024-08-30',
        mobile: '9999999999',
        email: 'admin@example.com',
        image: null,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleFileChange = (e) => {
        setFormData((prevData) => ({
            ...prevData,
            image: e.target.files[0],
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
    
    };

    return (
        <div className="w-full p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl text-left mb-6" style={{ fontSize: '20px', fontWeight: 500 }}>
               
            </h1>
            <img
                src={formData.image ? URL.createObjectURL(formData.image) : 'https://devserver.foodlemon.com/icons.png'}
                alt="User Profile"
                className="w-24 h-24 rounded-full object-cover"
            />

            <form onSubmit={handleSubmit}>
                <div className="flex justify-center mb-6">
                    <div className="relative align-item-left">

                        <input
                            type="file"
                            name="image"
                            id="image-upload"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <label
                            htmlFor="image-upload"
                            className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white text-sm font-semibold cursor-pointer"
                        >
                            Change Image
                        </label>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Name
                        </label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="birth" className="block text-sm font-medium text-gray-700">
                            Date of Birth
                        </label>
                        <input
                            type="date"
                            id="birth"
                            name="birth"
                            value={formData.birth}
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
                            Phone
                        </label>
                        <input
                            type="tel"
                            id="mobile"
                            name="mobile"
                            value={formData.mobile}
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            pattern="\d{10}"
                            title="Please enter exactly 10 digits"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button
                        type="submit"
                        className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
                    >
                        Update Profile
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UserProfile;
