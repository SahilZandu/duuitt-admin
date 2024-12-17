"use client";
import React, { useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/Button/Button";
import apiRequest from "@/lib/utils/apiInstance";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const VerifyOtp = () => {
    const [otp, setOtp] = useState(["", "", "", ""]);
    const [errors, setErrors] = useState({});
    const [loadingState, setLoadingState] = useState({
        verifyOtp: false,   // Loading state for verifying OTP
        resendOtp: false,   // Loading state for resending OTP
    });
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const email = queryParams.get('email');


    const handleOtpChange = (e, index) => {
        const value = e.target.value;
        if (/[^0-9]/.test(value)) return; 

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        if (value && index < otp.length - 1) {
            document.getElementById(`otp-${index + 1}`).focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace" && otp[index] === "") {
            if (index > 0) {
                document.getElementById(`otp-${index - 1}`).focus();
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const otpCode = otp.join("");
        console.log("🚀 ~ handleSubmit ~ otpCode:", otpCode)
        let newErrors = {};
  
        if (!otpCode) {
            newErrors.otp = "OTP is required";
        } else if (otpCode.length !== 4) {
            newErrors.otp = "OTP must be exactly 4 digits";
        } else if (/[^0-9]/.test(otpCode)) {
            newErrors.otp = "OTP must only contain digits";
        } else if (otpCode === "0000") {
            newErrors.otp = "The OTP cannot be all zeros. Please enter a valid OTP.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setLoadingState(prev => ({ ...prev, verifyOtp: true }));  
        try {
            const response = await apiRequest("POST", "/verify-otp", { otp: Number(otpCode), email });
            console.log("🚀 ~ handleSubmit ~ response:", response)
            if (response?.data?.statusCode === 400) {
                toast.error(response?.data?.message);
                setOtp(["", "", "", ""]);
            }
            if (response?.data?.statusCode === 200) {
                toast.success(response?.data?.message);
                Cookies.set("authToken", response?.data?.data?.access_token);
                navigate(`/dashboard`);
            }
        } catch (error) {
            console.log("🚀 ~ handleSubmit ~ error:", error);
        } finally {
            setLoadingState(prev => ({ ...prev, verifyOtp: false }));  
        }
    };

    const handleResendOtp = async () => {
        setErrors("");
        setLoadingState(prev => ({ ...prev, resendOtp: true }));
        try {
            const response = await apiRequest("POST", "/send-otp", { email });
            console.log("🚀 ~ handleResendOtp ~ response:", response);
            toast.success(response?.data?.message);
        } catch (error) {
            console.log("🚀 ~ handleResendOtp ~ error:", error)
        } finally {
            setLoadingState(prev => ({ ...prev, resendOtp: false }));
        }
    };

    return (
        <main className="auth-container">
            <div className="bg-white p-7 2xl:p-10 rounded-xl">
                <div className="grid grid-cols-1 gap-[30px] 2xl:gap-[50px]">
                    <div>
                        <h1 className="text-[24px] 2xl:text-[32px] font-semibold text-center mb-2">
                            Verify your Account
                        </h1>
                        <h2 className="text-xs 2xl:text-sm text-center font-normal text-[#828282]">
                            We sent a code to your email. Enter the code to verify your account.
                        </h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-6 2xl:gap-10">
                            <div>
                                <div className="flex justify-center gap-2">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            type="text"
                                            id={`otp-${index}`}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(e, index)}
                                            onKeyDown={(e) => handleKeyDown(e, index)} // Handle backspace key
                                            maxLength={1}
                                            className="w-12 h-12 text-center border border-gray-300 rounded-md"
                                            placeholder="-"
                                        />
                                    ))}
                                </div>
                                {errors.otp && (
                                    <span className="text-red-500 text-sm">{errors.otp}</span>
                                )}
                            </div>
                            <div className="grid grid-cols-1 gap-[20px] 2xl:gap-[30px]">
                                <Button type="submit" className="button" disabled={loadingState.verifyOtp}>Verify OTP</Button>
                                <Button
                                    type="button"
                                    className="button button-default"
                                    onClick={handleResendOtp}
                                    disabled={loadingState.resendOtp}
                                >
                                    {loadingState.resendOtp ? 'Resending...' : 'Resend Code'}
                                </Button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </main>
    );
};

export default VerifyOtp;
