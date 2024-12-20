import React, { useState } from "react";
import MenuIcon from "@/lib/MenuIcon/MenuIcon";
import { Link, useNavigate } from "react-router-dom";
import { logOut } from "../../lib/utils/auth";

const Header = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleLogOut = () => {
    logOut(navigate);
    setIsOpen(false); // Close dropdown on logout
  };

  return (
    <div className="flex items-center py-3 2xl:py-5 pr-5 xl:pl-0 pl-5">
      <div className="flex flex-wrap items-center [&>*]:mr-3 md:[&>*]:mr-6 2xl:[&>*]:mr-8 [&>*:last-child]:mr-0 ml-auto">
        <div className="relative bg-white w-8 2xl:w-11 h-8 2xl:h-11 flex items-center justify-center rounded-full">
          <div className="text-lg 2xl:text-2xl">
            <MenuIcon name="notification" size="1em" />
          </div>
          <span className="text-center w-4 h-4 block absolute top-0 right-0 bg-[#E14141] text-[10px] font-medium text-white rounded">
            0
          </span>
        </div>
        <div className="relative">
          <div
            className="flex items-center justify-center"
            onClick={toggleDropdown}
          >
            <div className="block w-8 2xl:w-11 h-8 2xl:h-11 text-[10px] font-medium text-white rounded-full mr-1 overflow-hidden">
              <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-500 pointer-events-none text-base text-lg 2xl:text-2xl">
                <MenuIcon name="user" size="1em" />
              </div>
            </div>
            <MenuIcon name="dropdown" />
          </div>
          {isOpen && (
            <div
              className="dropdown-menu absolute right-0 shadow p-2 w-[125px] bg-white transition-opacity duration-300 opacity-100"
              style={{ transition: "opacity 0.3s ease-in-out" }}
            >
              <ul>
                <li
                  style={{ cursor: "pointer" }}
                  className="my-[10px]"
                  onClick={() => setIsOpen(false)} // Close dropdown on link click
                >
                  <Link to="/dashboard/profile" className="text-black flex">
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
                >
                  <span className="flex gap-[10px] items-center">
                    <MenuIcon name="sign-out" /> Sign out
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
