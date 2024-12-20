import React, { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import FormControl from '@/components/FormControl/FormControl';
import Input from '@/components/Input/Input';
import Switcher from '@/components/Switcher/Switcher';
import apiRequest from "@/lib/utils/apiInstance";
import PhoneNumberInput from '@/components/PhoneNumberInput/PhoneNumberInput';
import { useLocation, useNavigate } from 'react-router-dom';
import Dropdown from '../../../../components/DropDown/DropDown';
import { toast } from 'react-toastify';

const AddVendor = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        password: '',
        date_of_birth: '',
        gender: '',
        is_active: false,
        restaurant_name: '',
        // status: false,
    });
    console.log("🚀 ~ AddVendor ~ formData:", formData)
    const [errors, setErrors] = useState({});
    console.log("🚀 ~ AddVendor ~ errors:", errors)
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const isEditVendor = queryParams.get('edit');
    console.log("🚀 ~ AddVendor ~ isEditVendor:", isEditVendor);
    const navigate = useNavigate();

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
        return Object.keys(newErrors).length === 0;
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


    const handleSwitcherChange = (value) => {
        setFormData((prev) => ({
            ...prev,
            is_active: value,
        }));
        setErrors((prevErrors) => ({
            ...prevErrors,
            is_active: undefined,
        }));
    };

    useEffect(() => {
        const fetchVendorDetails = async () => {
            if (isEditVendor) {
                try {
                    const editId = queryParams.get('editId');
                    const response = await apiRequest("POST", `/get`, { vendor_id: editId });
                    const vendorData = response?.data?.data[0];
                    console.log("🚀 ~ fetchVendorDetails ~ vendorData:", vendorData)

                    const fullName = vendorData?.name || '';
                    const nameParts = fullName.split(' ');
                    const firstName = nameParts[0] || '';
                    const lastName = nameParts.slice(1).join(' ') || '';
                    const dob = vendorData?.date_of_birth ? new Date(vendorData?.date_of_birth) : null;
                    const formattedDateOfBirth = dob ? dob.toISOString().split('T')[0] : '';

                    setFormData({
                        first_name: firstName,
                        last_name: lastName,
                        phone: vendorData?.phone ? String(vendorData?.phone) : '',
                        email: vendorData?.email || '',
                        password: '',
                        date_of_birth: formattedDateOfBirth || '',
                        gender: vendorData?.gender || '',
                        is_active: vendorData?.is_active || false,
                        restaurant_name: vendorData?.restaurants[0]?.name || '',
                    });
                } catch (error) {
                    console.error('Error fetching vendor details:', error);
                }
            }
        };

        fetchVendorDetails();
    }, [isEditVendor]);




    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (!validateForm()) {
            setIsSubmitting(false);
            return;
        }

        try {
            // Ensure the date is in the YYYY-MM-DD format
            const formattedDate = new Date(formData.date_of_birth).toISOString().split('T')[0];

            const newFormData = {
                ...formData,
                name: `${formData.first_name.trim()} ${formData.last_name.trim()}`,
                date_of_birth: formattedDate,
                gender: formData.gender,
                is_active: formData?.is_active ? "true" : "false"
            };

            console.log("🚀 ~ handleSubmit ~ newFormData:", newFormData);
            delete newFormData?.first_name;
            delete newFormData?.last_name;

            const response = await apiRequest("POST", "/add-profile", newFormData);
            console.log("🚀 ~ handleSubmit ~ response:", response);
            if (response?.data?.statusCode === 200) {
                toast.success(response?.data?.message);
                navigate('/vendors');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const genderOptions = [
        { value: "male", label: "Male" },
        { value: "female", label: "Female" },
        { value: "others", label: "Other" },
    ];
    const redirectBack = () => {
        navigate('/vendors')
    }
    return (
        <div className="max-w-full">
            <div className="page-header mb-2">
                <div className="row align-items-center">
                    <div className="col">
                        <div className="header-title">
                            <button className="btn btn-blue-500 btn-xs rounded-full" onClick={redirectBack}>
                                <i className="mdi mdi-arrow-left"></i>
                                <span>Back</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 gap-20 bg-white">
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
                                {!isEditVendor && (
                                    <FormControl label="Password">
                                        <Input
                                            name="password"
                                            placeholder="******"
                                            value={formData?.password}
                                            onChange={handleChange}
                                        />
                                        {errors && errors?.password && (
                                            <span className="error">
                                                {errors?.password}
                                            </span>
                                        )}
                                    </FormControl>
                                )}


                                <FormControl label="Date Of Birth">
                                    <Input
                                        name="date_of_birth"
                                        type="date"
                                        value={formData?.date_of_birth}
                                        onChange={handleChange}
                                    />
                                    {errors && errors?.date_of_birth && (
                                        <span className="error">
                                            {errors?.date_of_birth}
                                        </span>
                                    )}
                                </FormControl>
                                <FormControl label="Select Gender">
                                    <Dropdown
                                        placeholder="Select Gender"
                                        options={genderOptions}
                                        value={formData.gender}
                                        onChange={(value) => setFormData({ ...formData, gender: value })}
                                        error={errors.gender}
                                    />
                                    {errors && errors?.gender && (
                                        <span className="error">
                                            {errors?.gender}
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
                                        initial={formData?.is_active}
                                        onClick={handleSwitcherChange}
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
