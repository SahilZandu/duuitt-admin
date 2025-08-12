import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="fixed bottom-0 right-0 w-full xl:max-w-[calc(100%-200px)] 2xl:max-w-[calc(100%-230px)] bg-white border-t py-3 px-4 sm:px-6 lg:px-8 shadow-sm">
      <div className="text-center text-sm text-gray-600">
        <span>
          &copy; {currentYear} <strong className="text-gray-800">Duuitt</strong>{" "}
          — All rights reserved.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
