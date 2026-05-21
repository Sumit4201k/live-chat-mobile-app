export const getDisplayName = (user) =>
  user?.Fullname || user?.fullName || user?.Email || user?.email || "Unknown User";

export const getEmail = (user) => user?.Email || user?.email || "";

export const getInitials = (user) => {
  const name = getDisplayName(user);
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
};
