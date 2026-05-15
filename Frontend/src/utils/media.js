export const mediaUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = process.env.REACT_APP_API_BASE || "http://localhost:8080";
  return `${base}${path}`;
};
