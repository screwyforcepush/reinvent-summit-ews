
import React from 'react';

const LightFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#F1F1F1] py-4">
      <div className="container mx-auto text-center">
        <p className="text-[#6D6E6E] text-sm">© Valize {currentYear}</p>
      </div>
    </footer>
  );
};

export default LightFooter;
