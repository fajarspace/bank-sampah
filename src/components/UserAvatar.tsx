"use client";

import { useEffect, useState } from "react";

interface UserAvatarProps {
  name: string;
  avatarUrl: string | null;
  className?: string;
  fallbackClassName?: string;
}

export function UserAvatar({
  name,
  avatarUrl,
  className = "h-11 w-11 rounded-full border-2 border-white/30 object-cover",
  fallbackClassName = "flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-sm font-extrabold text-white ring-2 ring-white/25",
}: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  if (avatarUrl && !imgError) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={className}
      />
    );
  }

  return <div className={fallbackClassName}>{initials || "BS"}</div>;
}
