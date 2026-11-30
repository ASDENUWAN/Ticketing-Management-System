import { useEffect, useState } from "react";

import { Link } from "react-router";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Ticket,
} from "lucide-react";

import useTimedMessage from "../../hooks/useTimedMessage";

import { ticketsApi, ticketApiError } from "./ticketsApi";

import { formatTicketDate, ticketStatusClass } from "./ticketUtils";

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);

  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");

  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const errorNotice = useTimedMessage(30000);

  const showError = errorNotice.show;
  const clearError = errorNotice.clear;

  // Search by ticket number with a short delay.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setTerm(search.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTickets() {
      setLoading(true);
      setFailed(false);
      clearError();

      try {
        const response = await ticketsApi.mine({
          page,
          search: term,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const nextMeta = {
          current_page: Number(response.meta?.current_page ?? 1),

          last_page: Math.max(1, Number(response.meta?.last_page ?? 1)),

          per_page: Number(response.meta?.per_page ?? 15),

          total: Number(response.meta?.total ?? 0),
        };

        if (page > nextMeta.last_page) {
          setPage(nextMeta.last_page);
          return;
        }

        setTickets(Array.isArray(response.data) ? response.data : []);

        setMeta(nextMeta);
      } catch (error) {
        if (controller.signal.aborted) return;

        setFailed(true);
        setTickets([]);
        showError(ticketApiError(error));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTickets();

    return () => controller.abort();
  }, [page, term, refreshKey, showError, clearError]);

  const from = meta.total ? (meta.current_page - 1) * meta.per_page + 1 : 0;

  const to = meta.total ? Math.min(from + tickets.length - 1, meta.total) : 0;

  return (
    <div className="space-y-6">
      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tickets</h1>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            All support requests you've submitted.
          </p>
        </div>

        <Link
          to="/tickets/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-deep"
        >
          <Plus size={18} />
          New ticket
        </Link>
      </div>

      {/* FILTER / SEARCH */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search by ticket number"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              maxLength={80}
              placeholder="Search ticket number, e.g. CITS-000001"
              className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-red-100"
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => setRefreshKey((value) => value + 1)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {errorNotice.message && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {errorNotice.message}
        </div>
      )}

      {/* CONTENT */}
      {loading ? (
        <div
          role="status"
          className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500"
        >
          Loading your tickets...
        </div>
      ) : failed ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Ticket size={32} className="mx-auto text-slate-400" />

          <h2 className="mt-4 font-bold text-slate-900">
            Couldn't load your tickets
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => setRefreshKey((value) => value + 1)}
            className="mt-5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-brand">
            <Ticket size={30} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            {term
              ? "No matching tickets"
              : "You haven't submitted any tickets yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
            {term
              ? "Try a different ticket number."
              : "Need help with a system? You can submit a request and track it here."}
          </p>

          {term ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTerm("");
                setPage(1);
              }}
              className="mt-5 text-sm font-semibold text-brand hover:underline"
            >
              Clear search
            </button>
          ) : (
            <Link
              to="/tickets/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-deep"
            >
              <Plus size={17} />
              Create your first ticket
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              to={`/tickets/${ticket.id}`}
              className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-red-200 hover:shadow-md sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-3 text-brand">
                    <Ticket size={22} />
                  </div>

                  <div className="min-w-0">
                    <p className="font-mono text-base font-bold text-brand">
                      {ticket.ticket_number}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {ticket.system?.name || "System"}
                    </p>
                  </div>
                </div>

                <span
                  className={[
                    "w-fit rounded-full px-3 py-1.5 text-xs font-semibold",
                    ticketStatusClass(ticket.status?.code),
                  ].join(" ")}
                >
                  {ticket.status?.name || "Unknown"}
                </span>
              </div>

              <p className="mt-4 line-clamp-2 break-words text-sm leading-6 text-slate-600">
                {ticket.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span>{ticket.ticket_type?.name}</span>

                  <span>·</span>

                  <span>{ticket.module_label || "Other / I'm not sure"}</span>

                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={14} />
                    {formatTicketDate(ticket.created_at)}
                  </span>

                  {ticket.attachments_count > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <FileText size={14} />
                      {ticket.attachments_count} files
                    </span>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand group-hover:underline">
                  View details
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* PAGINATION */}
      {!loading && !failed && meta.total > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {from}–{to} of {meta.total} tickets
          </p>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((value) => value - 1)}
              className="rounded-lg border border-slate-200 p-2.5 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-xs font-medium text-slate-600">
              Page {meta.current_page} of {meta.last_page}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={page >= meta.last_page}
              onClick={() => setPage((value) => value + 1)}
              className="rounded-lg border border-slate-200 p-2.5 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
