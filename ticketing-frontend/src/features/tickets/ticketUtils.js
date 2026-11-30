export function formatTicketDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(Number(bytes))) {
    return "Unknown size";
  }

  const size = Number(bytes);

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function ticketStatusClass(code) {
  const styles = {
    open: "bg-sky-50 text-sky-800",
    assigned: "bg-indigo-50 text-indigo-800",
    in_progress: "bg-amber-50 text-amber-800",
    waiting_for_user: "bg-orange-50 text-orange-800",
    resolved: "bg-emerald-50 text-emerald-800",
    closed: "bg-slate-100 text-slate-700",
  };

  return styles[code] || "bg-slate-100 text-slate-700";
}

export function firstTicketValidationError(errors, field) {
  if (!errors || typeof errors !== "object") {
    return "";
  }

  const message = errors[field];

  return Array.isArray(message) ? message[0] || "" : "";
}
