import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import GstForm from './Forms/GstForm/GstForm';
import PanForm from './Forms/PanForm/PanForm';
import FssaiForm from './Forms/FssaiForm/FssaiForm';
import ProfileForm from './Forms/ProfileForm/ProfileForm';
import BankForm from './Forms/BankForm/BankForm';
import apiRequest from '../../../../../lib/utils/apiInstance';

const EditAllVendorRequest = () => {
    const [vendorData, setVendorData] = useState(null);
    const [formType, setFormType] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);

    const editId = queryParams.get('editId');
    const requestToUpdate = queryParams.get('requestToUpdate');
    useEffect(() => {
        handleRequestData();
        if (requestToUpdate) {
            setFormType(requestToUpdate);
        }
    }, [requestToUpdate]);

    const handleSubmit = async (e) => {
        alert('handleSubmit')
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


             newFormData?.first_name;
             newFormData?.last_name;

            const response = await apiRequest("POST", "vendor/add-profile", newFormData);
           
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
    const handleRequestData = async () => {
        try {
            const response = await apiRequest("POST", "/admin/requests/edit", { request_id: editId });
            const rawData = response?.data?.data || [];
            setVendorData(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    const renderForm = () => {

        switch (formType) {
            case 'gstn_detail_update':
                return <GstForm vendorData={vendorData} requestID={editId}/>;
            case 'pan_detail_update':
                return <PanForm vendorData={vendorData}requestID={editId} />;
            case 'fssai_detail_update':
                return <FssaiForm vendorData={vendorData} requestID={editId}/>;
            case 'Profile Update':
                return <ProfileForm vendorData={vendorData}requestID={editId} />;
            case 'bank_detail_update':
                return <BankForm vendorData={vendorData} requestID={editId}/>;
            default:
                return <div>Invalid request type</div>;
        }
    };

    return (
        <div className="edit-vendor-page">
            <form>
                {renderForm()}
            </form>
        </div>
    );
};

export default EditAllVendorRequest;
