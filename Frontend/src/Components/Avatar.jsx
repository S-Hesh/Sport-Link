// src/Components/Avatar.jsx
import React from "react";
import { mediaUrl } from "../utils/media";

const Avatar = ({
  src,
  name,
  size = 40,
  ring = false,
  own = false,
  className = "",
}) => {
  let photo = src || "";
  let displayName = name || "?";

  if (own) {
    try {
      const currentUser = JSON.parse(localStorage.getItem("current_user") || "{}");
      photo = src || currentUser?.avatarUrl || "";
      displayName = name || currentUser?.fullName || "?";
    } catch { /* ignore */ }
  }

  photo = mediaUrl(photo) || "";

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`rounded-full overflow-hidden ${ring ? "ring-2 ring-pink-600" : ""} ${className}`}
      style={{ width: size, height: size }}
      title={displayName}
    >
      {photo ? (
        <img src={photo} alt={displayName} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-gray-700 flex items-center justify-center text-white text-sm">
          {initials}
        </div>
      )}
    </div>
  );
};

export default Avatar;
