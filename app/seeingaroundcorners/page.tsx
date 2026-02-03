"use client";

import React, { Suspense } from 'react';
import SeeingAroundCorners from '../pages/SeeingAroundCorners';

// Loading fallback component
const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-pulse text-xl">Loading...</div>
  </div>
);

export default function SeeingAroundCornersPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SeeingAroundCorners />
    </Suspense>
  );
} 