"use client";

import Image from "next/image";

const ProfileImage = () => {
  return (
    <div className="relative w-full h-full rounded-full overflow-hidden">
      <Image
        src="/profile-placeholder.jpg"
        alt="Profile"
        fill
        sizes="(max-width: 768px) 96px, 128px"
        priority
        className="object-cover pointer-events-none"
        draggable={false}
      />
    </div>
  );
};

export default ProfileImage;
