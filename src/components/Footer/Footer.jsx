import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <nav className="fixed bottom-0 right-0 w-full xl:max-w-[calc(100%-200px)] 2xl:max-w-[calc(100%-260px)] bg-white border-t py-2 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <span>© {currentYear} Meri Company, Inc. All rights reserved.</span>
      </div>
    </nav>
  );
};

export default Footer;
