// hooks/useFormValidation.js
import { useState } from 'react';

// Custom hook for form validation
const useFormValidation = (initialState) => {
    const [formData, setFormData] = useState(initialState);
    const [errors, setErrors] = useState({});

    const validateEmail = (email) => {
        const regex = /\S+@\S+\.\S+/;
        return regex.test(email);
    };

    const validateForm = () => {
        const newErrors = {};
        
        // Loop through form data and validate each field
        for (const key in formData) {
            if (formData[key].trim() === '') {
                newErrors[key] = `${key} is required`;
            }
        }

        // Specific email validation
        if (formData.email && !validateEmail(formData.email)) {
            newErrors.email = 'Invalid email address';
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
    };

    return {
        formData,
        setFormData,
        errors,
        validateForm,
        handleChange,
    };
};

export default useFormValidation;
