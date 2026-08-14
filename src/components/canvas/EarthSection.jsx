"use client"; // If using Next.js App Router

import React from "react";
import EarthCanvas from "./EarthCanvas";

export const EarthSection = () => {
  return (
    <div className="w-full h-[350px] md:h-[550px] xl:h-[600px] flex items-center justify-center">
      <EarthCanvas />
    </div>
  );
};

export default EarthSection;
