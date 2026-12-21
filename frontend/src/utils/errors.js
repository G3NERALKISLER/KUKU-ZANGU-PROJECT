export function readErrors(err, fallback = "Something went wrong.") {
  const data = err.response?.data;
  if (!err.response) return "Cannot reach the server.";
  if (!data || typeof data === "string") {
    return `${fallback} (status ${err.response.status})`;
  }
  if (Array.isArray(data)) return data.join(" ");
  if (data.detail) return data.detail;
  return Object.entries(data)
    .map(([field, msgs]) => {
      const text = Array.isArray(msgs) ? msgs.join(" ") : String(msgs);
      return field === "non_field_errors" ? text : `${field}: ${text}`;
    })
    .join(" ");
}