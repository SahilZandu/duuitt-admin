import React, { useState, useRef, useEffect } from "react";
import MenuIcon from "@/lib/MenuIcon/MenuIcon";
import { Link, useNavigate } from "react-router-dom";
import { logOut } from "../../lib/utils/auth";
import logo from '@/assets/Images/logo.png';

const Header = () => {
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
    <nav className="border-2 w-full">
      <div className="mx-auto py-2 px-4 sm:px-6 lg:px-8">
        <div className="relative flex h-16 items-center justify-between">
          {/* Mobile menu button */}
          <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
            <button
              type="button"
              className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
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
            <div className="flex shrink-0 items-center">
              <img src={logo} alt="Logo" className="h-12 w-auto" />
            </div>
          </div>

          {/* Profile and Notification */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
            {/* Notification Icon */}
            <div className="relative bg-white w-8 2xl:w-11 h-8 2xl:h-11 flex items-center justify-center rounded-full">
              <div className="text-lg 2xl:text-2xl">
                <MenuIcon name="notification" size="1em" />
              </div>
              <span className="text-center w-4 h-4 block absolute top-0 right-0 bg-[#E14141] text-[10px] font-medium text-white rounded">
                0
              </span>
            </div>

            <div className="relative ml-3" ref={dropdownRef}> {/* Apply ref to the dropdown menu */}
              <div>
                <button
                  type="button"
                  className="relative flex rounded-full bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800"
                  id="user-menu-button"
                  aria-expanded="false"
                  aria-haspopup="true"
                  onClick={toggleDropdown}
                >
                  <span className="sr-only">Open user menu</span>
                  <img
                    className="w-8 h-8 rounded-full"
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    alt="User Profile"
                  />
                </button>
              </div>

              {isOpen && (
                <div className="absolute right-0 mt-2 pl-4 w-36 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black/5 focus:outline-none">
                  <ul>
                    <li
                      style={{ cursor: "pointer" }}
                      className="my-2"
                      onClick={() => setIsOpen(false)}
                    >
                      <Link to="/dashboard/profile" className="text-black flex items-center gap-2 whitespace-nowrap">
                        <MenuIcon name="settings" />
                        Profile
                      </Link>
                    </li>
                    <li
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        handleLogOut();
                        setIsOpen(false); // Close dropdown on logout
                      }}
                      className="flex items-center gap-2 my-2 whitespace-nowrap"
                    >
                      <MenuIcon name="sign-out" />
                      <span>Sign out</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
