export function getApiError(error) {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = item.loc?.slice(1).join(".");

        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join("\n");
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (!error.response) {
    return "Unable to connect to the API.";
  }

  return error.message || "Something went wrong.";
}
