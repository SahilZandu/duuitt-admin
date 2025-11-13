import React, { useState, useRef, useEffect } from "react";
import MenuIcon from "@/lib/MenuIcon/MenuIcon";
import { Link, useNavigate } from "react-router-dom";
import { logOut } from "../../lib/utils/auth";
import logo from '@/assets/Images/logo.png';
import Profile from '../../assets/Images/profile.jpg';

const Header = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null); // Create a reference for the dropdown menu

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleLogOut = () => {
    logOut(navigate);
    setIsOpen(false); // Close dropdown on logout
  };

  // Close the dropdown if click happens outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false); // Close the dropdown if the click is outside
      }
    };

    // Add event listener when dropdown is open
    if (isOpen) {
      document.addEventListener("click", handleClickOutside);
    } else {
      document.removeEventListener("click", handleClickOutside);
    }

    // Clean up event listener on component unmount or when dropdown closes
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <nav className="border-b w-full border-b-gray-200 h-full">
      <div className="mx-auto py-2 px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between">
          {/* Mobile menu button */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={onMenuClick}
              className="relative inline-flex items-center justify-center bg-white rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-gray-300 md:hidden"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="absolute -inset-0.5"></span>
              <span className="sr-only">Open main menu</span>
              <svg
                className="block size-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>
          </div>

          <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">

          </div>
         
        </div>
      </div>
    </nav>
  );
};

export default Header;
