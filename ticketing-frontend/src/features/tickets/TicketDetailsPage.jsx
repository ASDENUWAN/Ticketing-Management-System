import { useEffect, useState } from "react";

import { Link, useParams } from "react-router";

import {
  ArrowLeft,
  CalendarDays,
  Download,
  FileText,
  Image as ImageIcon,
  Monitor,
  Paperclip,
  RefreshCw,
  Ticket,
} from "lucide-react";

import useTimedMessage from "../../hooks/useTimedMessage";

import { ticketsApi, ticketApiError } from "./ticketsApi";

import {
  formatFileSize,
  formatTicketDate,
  ticketStatusClass,
} from "./ticketUtils";

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="mt-2 flex items-start gap-2">
        {Icon && <Icon size={17} className="mt-0.5 shrink-0 text-slate-400" />}

        <p className="break-words text-sm font-medium text-slate-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

export default function TicketDetailsPage() {
  const { ticketId } = useParams();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [downloadingId, setDownloadingId] = useState(null);

  const errorNotice = useTimedMessage(30000);

  const showError = errorNotice.show;
  const clearError = errorNotice.clear;

  useEffect(() => {
    const controller = new AbortController();

    async function loadTicket() {
      setLoading(true);
      setFailed(false);
      clearError();

      try {
        const response = await ticketsApi.show(ticketId, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setTicket(response.data);
      } catch (error) {
        if (controller.signal.aborted) return;

        setFailed(true);
        setTicket(null);
        showError(ticketApiError(error));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTicket();

    return () => controller.abort();
  }, [ticketId, refreshKey, showError, clearError]);

  async function downloadAttachment(attachment) {
    if (downloadingId !== null) return;

    setDownloadingId(attachment.id);
    clearError();

    try {
      await ticketsApi.downloadAttachment(attachment);
    } catch (error) {
      showError(ticketApiError(error));
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* NAVIGATION */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/my-tickets"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand"
        >
          <ArrowLeft size={17} />
          Back to My Tickets
        </Link>

        <button
          type="button"
          disabled={loading}
          onClick={() => setRefreshKey((value) => value + 1)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {errorNotice.message && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {errorNotice.message}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500"
        >
          Loading ticket details...
        </div>
      ) : failed || !ticket ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Ticket size={34} className="mx-auto text-slate-400" />

          <h1 className="mt-4 text-lg font-bold text-slate-900">
            Ticket details unavailable
          </h1>

          <p className="mt-2 text-sm leading-7 text-slate-500">
            This ticket may not exist, or you may no longer have access to it.
          </p>

          <Link
            to="/my-tickets"
            className="mt-5 inline-block text-sm font-semibold text-brand hover:underline"
          >
            Return to My Tickets
          </Link>
        </div>
      ) : (
        <>
          {/* TICKET SUMMARY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ticket number
                </p>

                <h1 className="mt-2 break-all font-mono text-2xl font-bold text-brand sm:text-3xl">
                  {ticket.ticket_number}
                </h1>

                <p className="mt-3 text-sm text-slate-500">
                  Submitted on {formatTicketDate(ticket.created_at)}
                </p>
              </div>

              <span
                className={[
                  "rounded-full px-4 py-2 text-sm font-semibold",
                  ticketStatusClass(ticket.status?.code),
                ].join(" ")}
              >
                {ticket.status?.name || "Unknown"}
              </span>
            </div>

            <div className="mt-7 grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                label="Ticket type"
                value={ticket.ticket_type?.name}
                icon={Ticket}
              />

              <Detail
                label="System"
                value={ticket.system?.name}
                icon={Monitor}
              />

              <Detail
                label="System part"
                value={ticket.module_label || "Other / I'm not sure"}
              />

              <Detail label="Priority" value={ticket.priority?.name} />

              <Detail label="Status" value={ticket.status?.name} />

              <Detail
                label="Submitted"
                value={formatTicketDate(ticket.created_at)}
                icon={CalendarDays}
              />
            </div>
          </section>

          {/* DESCRIPTION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-slate-900">
              Your description
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              The information you submitted to CITS.
            </p>

            <div className="mt-5 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-5 text-sm leading-7 text-slate-700">
              {ticket.description}
            </div>
          </section>

          {/* ATTACHMENTS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-2">
              <Paperclip size={20} className="text-brand" />

              <h2 className="text-lg font-bold text-slate-900">Attachments</h2>

              <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                {ticket.attachments?.length ?? 0}
              </span>
            </div>

            {!ticket.attachments?.length ? (
              <div className="mt-5 rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                No files were attached to this ticket.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {ticket.attachments.map((attachment) => {
                  const isImage = attachment.mime_type?.startsWith("image/");

                  const Icon = isImage ? ImageIcon : FileText;

                  const busy = downloadingId === attachment.id;

                  return (
                    <div
                      key={attachment.id}
                      className="flex min-w-0 flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="rounded-lg bg-slate-100 p-3 text-slate-500">
                          <Icon size={21} />
                        </div>

                        <div className="min-w-0">
                          <p className="break-all text-sm font-semibold text-slate-800">
                            {attachment.original_name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {formatFileSize(attachment.file_size)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={downloadingId !== null}
                        onClick={() => downloadAttachment(attachment)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-brand disabled:opacity-50"
                      >
                        <Download size={17} />
                        {busy ? "Downloading..." : "Download"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-xs leading-6 text-slate-500">
              Files are stored privately and are downloaded through an
              authenticated request.
            </p>
          </section>

          <div className="flex flex-wrap justify-between gap-3">
            <Link
              to="/my-tickets"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              My Tickets
            </Link>

            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-deep"
            >
              Submit another ticket
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
