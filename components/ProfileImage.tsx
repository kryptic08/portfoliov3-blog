"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProfileImage() {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden bg-gray-700 flex-shrink-0 flex items-center justify-center">
      {!imageError ? (
        <Image
          src="/profile-placeholder.jpg"
          alt="Kirby Cope"
          width={160}
          height={160}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        // Fallback content when image fails to load
        <span className="text-4xl text-gray-500">KC</span>
      )}
    </div>
  );
}
