import React, { useState } from 'react';
import Button from '@/components/Button/Button';
import FormControl from '@/components/FormControl/FormControl';
import Input from '@/components/Input/Input';
import Switcher from '@/components/Switcher/Switcher';
import apiRequest from "@/lib/utils/apiInstance";
import PhoneNumberInput from '@/components/PhoneNumberInput/PhoneNumberInput';
import { useLocation } from 'react-router-dom';

const AddVendor = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        restaurant_name: '',
        status: false,
    });
    const [errors, setErrors] = useState({});
    console.log("🚀 ~ AddVendor ~ errors:", errors)
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const isEditVendor = queryParams.get('edit');
    console.log("🚀 ~ AddVendor ~ isEditVendor:", isEditVendor);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.first_name.trim()) {
            newErrors.first_name = 'First Name is required';
        }
        if (!formData.last_name.trim()) {
            newErrors.last_name = 'Last Name is required';
        }
        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        }
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!formData.restaurant_name.trim()) {
            newErrors.restaurant_name = 'Restaurant Name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0; // Return true if no errors
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            [name]: undefined,
        }));
    };


    const handlePhoneChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            phone: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            phone: undefined,
        }));
    };


    const handleSwitcherChange = () => {
        setFormData((prev) => ({
            ...prev,
            status: !prev.status,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (!validateForm()) {
            setIsSubmitting(false);
            return;
        }
        try {
            const newFormData = {
                ...formData,
                name: `${formData.first_name.trim()} ${formData.last_name.trim()}`,
                status: formData.status ? 1 : 0,
            };
            delete newFormData?.first_name;
            delete newFormData?.last_name;
            console.log("🚀 ~ handleSubmit ~ newFormData:", newFormData);

            const response = await apiRequest("POST", "/update-profile", newFormData);
            console.log("🚀 ~ handleSubmit ~ response:", response);
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-full">
            <div className="grid grid-cols-1 gap-20">
                <div className="grid grid-cols-1 gap-12">
                    <div className="grid grid-cols-1 gap-3">
                        <h4 className="text-[24px] 2xl:text-[32px] font-semibold text-left">
                            {isEditVendor ? " Edit Vendor" : " Add Vendor"}
                        </h4>
                    </div>
                    <form className="block" onSubmit={handleSubmit}>
                        <div className="flex lg:flex-row flex-col lg:space-x-10 space-x-0 gap-4 lg:gap-0">
                            <div className="grid grid-cols-2 gap-5 flex-auto">
                                <FormControl label="First Name">
                                    <Input
                                        name="first_name"
                                        type="text"
                                        placeholder="John"
                                        value={formData.first_name}
                                        onChange={handleChange}
                                    />
                                    {errors && errors?.first_name && (
                                        <span className="error">
                                            {errors?.first_name}
                                        </span>
                                    )}
                                </FormControl>
                                <FormControl label="Last Name">
                                    <Input
                                        name="last_name"
                                        type="text"
                                        placeholder="Doe"
                                        value={formData.last_name}
                                        onChange={handleChange}
                                    />
                                    {errors && errors?.last_name && (
                                        <span className="error">
                                            {errors?.last_name}
                                        </span>
                                    )}
                                </FormControl>
                                <FormControl label="Phone">
                                    <PhoneNumberInput
                                        value={formData?.phone}
                                        onChange={handlePhoneChange}
                                    />
                                    {errors && errors?.phone && (
                                        <span className="error">
                                            {errors?.phone}
                                        </span>
                                    )}
                                </FormControl>
                                <FormControl label="Email">
                                    <Input
                                        name="email"
                                        placeholder="johndoe@email.com"
                                        value={formData?.email}
                                        onChange={handleChange}
                                    />
                                    {errors && errors?.email && (
                                        <span className="error">
                                            {errors?.email}
                                        </span>
                                    )}
                                </FormControl>
                                <FormControl label="Restaurant Name">
                                    <Input
                                        name="restaurant_name"
                                        type="text"
                                        placeholder="Restaurant Name"
                                        value={formData?.restaurant_name}
                                        onChange={handleChange}
                                    />
                                    {errors && errors?.restaurant_name && (
                                        <span className="error">
                                            {errors?.restaurant_name}
                                        </span>
                                    )}
                                </FormControl>
                                <div className="flex items-center mt-4 gap-[10px]">
                                    <Switcher
                                        checked={formData.status}
                                        onChange={handleSwitcherChange}
                                    />
                                    <span>Active/Inactive Account</span>
                                </div>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            isloading={isSubmitting}
                            disabled={isSubmitting}
                            className="button button-dark mt-12 min-w-[200px]"
                        >
                            {isEditVendor ? " Update Vendor" : " Add Vendor"}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddVendor;
