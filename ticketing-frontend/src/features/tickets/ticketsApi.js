import api from "../../api/client";

export const ticketsApi = {
  // Personal and Change Request options,
  // filtered by the authenticated user.
  async createOptions({ signal } = {}) {
    const response = await api.get("/api/tickets/create-options", { signal });

    return response.data;
  },

  // Modules for an authorized system and ticket type.
  async systemCategories({ ticketTypeId, systemId, signal }) {
    const response = await api.get("/api/tickets/system-categories", {
      params: {
        ticket_type_id: ticketTypeId,
        system_id: systemId,
      },
      signal,
    });

    return response.data;
  },

  // Multipart upload, including optional attachments.
  async create({
    ticketTypeId,
    systemId,
    systemCategoryId,
    description,
    attachments = [],
  }) {
    const formData = new FormData();

    formData.append("ticket_type_id", String(ticketTypeId));

    formData.append("system_id", String(systemId));

    // Omitting this field means
    // "Other / I'm not sure".
    if (systemCategoryId) {
      formData.append("system_category_id", String(systemCategoryId));
    }

    formData.append("description", description.trim());

    for (const file of attachments) {
      formData.append("attachments[]", file);
    }

    // Do not manually set Content-Type here.
    // The browser adds the multipart boundary.
    const response = await api.post("/api/tickets", formData);

    return response.data;
  },

  // Requester's own tickets only.
  async mine({ page = 1, search = "", signal } = {}) {
    const response = await api.get("/api/my-tickets", {
      params: {
        page,
        ...(search ? { search } : {}),
      },
      signal,
    });

    return response.data;
  },

  async show(ticketId, { signal } = {}) {
    const response = await api.get(`/api/tickets/${ticketId}`, { signal });

    return response.data;
  },

  // Download through the authenticated Axios client.
  // Never expose a public storage URL.
  async downloadAttachment(attachment) {
    const response = await api.get(`/api/ticket-attachments/${attachment.id}`, {
      responseType: "blob",
    });

    const objectUrl = URL.createObjectURL(response.data);

    const link = document.createElement("a");

    link.href = objectUrl;
    link.download = attachment.original_name || "attachment";

    document.body.appendChild(link);

    try {
      link.click();
    } finally {
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    }
  },
};

export function ticketApiError(error) {
  const status = error?.response?.status;

  if (status === 401) {
    return "Your session expired. Please sign in again.";
  }

  if (status === 403) {
    return "You no longer have permission to perform this action. Your system access may have changed.";
  }

  if (status === 404) {
    return "This ticket or attachment was not found, or you do not have access to it.";
  }

  if (status === 413) {
    return "The upload is too large. Please remove some files and try again.";
  }

  if (status === 419) {
    return "Your security session expired. Refresh the page and try again.";
  }

  if (status === 422) {
    return "Please check the information highlighted below.";
  }

  if (status === 429) {
    return "Too many requests. Please try again shortly.";
  }

  if (status === 503) {
    return "Ticket submission is temporarily unavailable. Please contact CITS support.";
  }

  if (!error?.response) {
    return "Unable to connect to the server. Check your connection and try again.";
  }

  return "Something went wrong. Please try again.";
}
