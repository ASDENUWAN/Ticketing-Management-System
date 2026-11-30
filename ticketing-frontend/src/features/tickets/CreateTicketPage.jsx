import { useEffect, useMemo, useRef, useState } from "react";

import { Link } from "react-router";

import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  FileText,
  Image as ImageIcon,
  Monitor,
  Paperclip,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Ticket,
  UploadCloud,
  X,
} from "lucide-react";

import useTimedMessage from "../../hooks/useTimedMessage";

import { ticketsApi, ticketApiError } from "./ticketsApi";

import { firstTicketValidationError, formatFileSize } from "./ticketUtils";

const MAX_DESCRIPTION = 10000;

const DEFAULT_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
];

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:cursor-not-allowed disabled:opacity-50";

function SectionHeading({ number, title, help }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-brand">
        {number}
      </span>

      <div>
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          {title}
        </h2>

        {help && (
          <p className="mt-1 text-sm leading-6 text-slate-500">{help}</p>
        )}
      </div>
    </div>
  );
}

function FilePreview({ file, onRemove, disabled }) {
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file.type.startsWith("image/")) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-500">
        {previewUrl ? (
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        ) : file.type.startsWith("image/") ? (
          <ImageIcon size={21} />
        ) : (
          <FileText size={21} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-medium text-slate-800"
          title={file.name}
        >
          {file.name}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {formatFileSize(file.size)}
        </p>
      </div>

      <button
        type="button"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
        disabled={disabled}
        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
      >
        <X size={18} />
      </button>
    </div>
  );
}

function SuccessView({ ticket, onAnother }) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
        <CheckCircle2 size={42} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-slate-900">
        Your ticket has been submitted
      </h1>

      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
        We've received your request. You can use the ticket number below to find
        it later.
      </p>

      <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-red-100 bg-red-50 px-5 py-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Your ticket number
        </p>

        <p className="mt-2 break-all font-mono text-2xl font-bold tracking-wide text-brand">
          {ticket.ticket_number}
        </p>

        <p className="mt-2 text-xs text-slate-600">
          Status: {ticket.status?.name || "Open"}
        </p>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to={`/tickets/${ticket.id}`} className={primaryButton}>
          View my ticket
          <ArrowRight size={17} />
        </Link>

        <button
          type="button"
          onClick={onAnother}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Plus size={17} />
          Submit another
        </button>
      </div>

      <Link
        to="/my-tickets"
        className="mt-5 inline-block text-sm font-medium text-brand hover:underline"
      >
        Go to My Tickets
      </Link>
    </div>
  );
}

export default function CreateTicketPage() {
  const fileInputRef = useRef(null);
  const descriptionRef = useRef(null);

  const [options, setOptions] = useState(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [optionsVersion, setOptionsVersion] = useState(0);

  const [typeId, setTypeId] = useState("");
  const [systemId, setSystemId] = useState("");
  const [moduleId, setModuleId] = useState("");

  const [systemSearch, setSystemSearch] = useState("");
  const [moduleSearch, setModuleSearch] = useState("");
  const [showAllModules, setShowAllModules] = useState(false);

  const [modules, setModules] = useState([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [modulesError, setModulesError] = useState("");

  const [description, setDescription] = useState("");
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);

  const [validationErrors, setValidationErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState(null);

  const errorNotice = useTimedMessage(30000);

  const ticketTypes = options?.ticket_types ?? [];

  const selectedType = ticketTypes.find((type) => String(type.id) === typeId);

  const systems = selectedType?.systems ?? [];

  const selectedSystem = systems.find(
    (system) => String(system.id) === systemId,
  );

  const maxFiles = options?.attachment_rules?.max_files ?? 5;

  const maxFileBytes =
    options?.attachment_rules?.max_file_bytes_exclusive ?? 2097152;

  const extensions =
    options?.attachment_rules?.extensions ?? DEFAULT_EXTENSIONS;

  const filteredSystems = useMemo(() => {
    const query = systemSearch.trim().toLowerCase();

    if (!query) return systems;

    return systems.filter((system) =>
      `${system.name} ${system.code}`.toLowerCase().includes(query),
    );
  }, [systems, systemSearch]);

  const filteredModules = useMemo(() => {
    const query = moduleSearch.trim().toLowerCase();

    if (!query) return modules;

    return modules.filter((module) =>
      `${module.name} ${module.code} ${module.description ?? ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [modules, moduleSearch]);

  const visibleModules =
    moduleSearch.trim() || showAllModules
      ? filteredModules
      : filteredModules.slice(0, 6);

  /*
   * Load ticket types and eligible systems.
   */
  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      setOptionsLoading(true);
      setOptionsError("");

      try {
        const response = await ticketsApi.createOptions({
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        const result = response.data;
        const types = result?.ticket_types ?? [];

        setOptions(result);

        setTypeId((previous) => {
          const existing = types.find((type) => String(type.id) === previous);

          const preferred =
            existing ||
            types.find((type) => type.code === "personal") ||
            types[0];

          return preferred ? String(preferred.id) : "";
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        setOptionsError(ticketApiError(error));
      } finally {
        if (!controller.signal.aborted) {
          setOptionsLoading(false);
        }
      }
    }

    loadOptions();

    return () => controller.abort();
  }, [optionsVersion]);

  /*
   * Load only the modules of the selected
   * system and ticket type.
   */
  useEffect(() => {
    if (!typeId || !selectedSystem) {
      setModules([]);
      setModulesLoading(false);
      setModulesError("");
      return;
    }

    const controller = new AbortController();

    async function loadModules() {
      setModulesLoading(true);
      setModulesError("");
      setModules([]);

      try {
        const response = await ticketsApi.systemCategories({
          ticketTypeId: Number(typeId),
          systemId: Number(systemId),
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setModules(response.data ?? []);
      } catch (error) {
        if (controller.signal.aborted) return;

        setModules([]);
        setModulesError(ticketApiError(error));
      } finally {
        if (!controller.signal.aborted) {
          setModulesLoading(false);
        }
      }
    }

    loadModules();

    return () => controller.abort();
  }, [typeId, systemId, selectedSystem?.id]);

  function selectType(id) {
    setTypeId(String(id));
    setSystemId("");
    setModuleId("");
    setSystemSearch("");
    setModuleSearch("");
    setShowAllModules(false);
    setModules([]);
    setValidationErrors({});
    errorNotice.clear();
  }

  function selectSystem(id) {
    setSystemId(String(id));
    setModuleId("");
    setModuleSearch("");
    setShowAllModules(false);
    setValidationErrors({});
    errorNotice.clear();
  }

  function fileKey(file) {
    return `${file.name}:${file.size}:${file.lastModified}`;
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList ?? []);

    if (!incoming.length) return;

    const next = [...files];
    const existing = new Set(next.map(fileKey));
    const problems = [];

    for (const file of incoming) {
      const extension = file.name.split(".").pop().toLowerCase();

      if (!extensions.includes(extension)) {
        problems.push(`${file.name}: choose a supported image or document.`);
        continue;
      }

      if (file.size >= maxFileBytes) {
        problems.push(`${file.name}: file must be smaller than 2 MB.`);
        continue;
      }

      if (file.size === 0) {
        problems.push(`${file.name}: empty files cannot be attached.`);
        continue;
      }

      if (existing.has(fileKey(file))) {
        continue;
      }

      if (next.length >= maxFiles) {
        problems.push(`You can attach up to ${maxFiles} files.`);
        break;
      }

      existing.add(fileKey(file));
      next.push(file);
    }

    setFiles(next);

    setFileError(problems.join(" "));

    setValidationErrors((previous) => ({
      ...previous,
      attachments: undefined,
      "attachments.0": undefined,
    }));
  }

  function handleFileInput(event) {
    addFiles(event.target.files);

    // Allows the same file to be selected again
    // after it has been removed.
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    if (submitting) return;

    addFiles(event.dataTransfer.files);
  }

  function resetForm() {
    setSuccessTicket(null);
    setSystemId("");
    setModuleId("");
    setDescription("");
    setFiles([]);
    setFileError("");
    setValidationErrors({});
    setSystemSearch("");
    setModuleSearch("");
    setShowAllModules(false);
    errorNotice.clear();

    const personal = ticketTypes.find((type) => type.code === "personal");

    setTypeId(
      personal ? String(personal.id) : String(ticketTypes[0]?.id ?? ""),
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting) return;

    errorNotice.clear();
    setValidationErrors({});

    if (!selectedType) {
      errorNotice.show("Please select a ticket type.");
      return;
    }

    if (!selectedSystem) {
      errorNotice.show("Please select the system you need help with.");
      return;
    }

    if (!description.trim()) {
      setValidationErrors({
        description: ["Please tell us what happened so we can help."],
      });

      descriptionRef.current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const response = await ticketsApi.create({
        ticketTypeId: selectedType.id,
        systemId: selectedSystem.id,
        systemCategoryId: moduleId || null,
        description,
        attachments: files,
      });

      setSuccessTicket(response.data);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      setValidationErrors(error.response?.data?.errors ?? {});

      errorNotice.show(ticketApiError(error));

      // The server is always authoritative.
      // Refresh available types/systems if
      // authorization changed while editing.
      if (error.response?.status === 403) {
        setOptionsVersion((value) => value + 1);
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (successTicket) {
    return <SuccessView ticket={successTicket} onAnother={resetForm} />;
  }

  if (optionsLoading && !options) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500"
      >
        Loading your available systems...
      </div>
    );
  }

  if (!options) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <CircleHelp size={32} className="mx-auto text-slate-400" />

        <h1 className="mt-4 text-lg font-bold text-slate-900">
          We couldn't load the ticket form
        </h1>

        <p className="mt-2 text-sm text-slate-600">{optionsError}</p>

        <button
          type="button"
          onClick={() => setOptionsVersion((value) => value + 1)}
          className={`${primaryButton} mt-5`}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* PAGE HEADER */}
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link to="/my-tickets" className="font-medium hover:text-brand">
            My Tickets
          </Link>

          <span>/</span>
          <span>New ticket</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          How can we help you?
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
          Tell us what you need help with. You don't need to know the technical
          details — just describe what's happening.
        </p>
      </div>

      {errorNotice.message && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <span>{errorNotice.message}</span>

          <button
            type="button"
            onClick={errorNotice.clear}
            aria-label="Dismiss error"
            className="shrink-0"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. TICKET TYPE */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            number="1"
            title="What kind of help do you need?"
            help="Choose the request type that best matches your situation."
          />

          {ticketTypes.length === 0 ? (
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
              Ticket types are currently unavailable. Please contact your CITS
              administrator.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {ticketTypes.map((type) => {
                const selected = String(type.id) === typeId;

                const changeRequest = type.code === "change_request";

                const Icon = changeRequest ? ShieldCheck : Ticket;

                return (
                  <button
                    key={type.id}
                    type="button"
                    disabled={submitting}
                    aria-pressed={selected}
                    onClick={() => selectType(type.id)}
                    className={[
                      "rounded-xl border-2 p-4 text-left transition",
                      "focus-visible:outline-2 focus-visible:outline-brand",
                      selected
                        ? "border-brand bg-red-50"
                        : "border-slate-200 hover:border-red-200",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={22}
                        className={selected ? "text-brand" : "text-slate-400"}
                      />

                      <CheckCircle2
                        size={19}
                        className={selected ? "text-brand" : "text-slate-200"}
                      />
                    </div>

                    <p className="mt-3 text-sm font-bold text-slate-900">
                      {type.name}
                    </p>

                    <p className="mt-1 text-xs leading-6 text-slate-600">
                      {changeRequest
                        ? "Request a change to a system you manage."
                        : "Report a problem or request help with a system."}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 2. SYSTEM */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeading
            number="2"
            title="Which system needs help?"
            help="Only systems available to your account are shown."
          />

          {!selectedType ? (
            <p className="mt-5 text-sm text-slate-500">
              Choose a ticket type first.
            </p>
          ) : systems.length === 0 ? (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-900">
                No eligible systems are available.
              </p>

              <p className="mt-2 text-xs leading-6 text-amber-900">
                Ask your CITS administrator to check your system assignment.
              </p>

              <Link
                to="/my-systems"
                className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
              >
                View My Systems
              </Link>
            </div>
          ) : (
            <>
              {systems.length > 4 && (
                <div className="relative mt-5">
                  <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    aria-label="Search assigned systems"
                    value={systemSearch}
                    onChange={(event) => setSystemSearch(event.target.value)}
                    placeholder="Search your systems..."
                    className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-red-100"
                  />
                </div>
              )}

              <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                {filteredSystems.map((system) => {
                  const selected = String(system.id) === systemId;

                  return (
                    <button
                      key={system.id}
                      type="button"
                      disabled={submitting}
                      aria-pressed={selected}
                      onClick={() => selectSystem(system.id)}
                      className={[
                        "flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition",
                        selected
                          ? "border-brand bg-red-50"
                          : "border-slate-200 hover:border-slate-300",
                      ].join(" ")}
                    >
                      <div className="rounded-lg bg-white p-2 text-brand">
                        <Monitor size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {system.name}
                        </p>

                        {system.description && (
                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {system.description}
                          </p>
                        )}
                      </div>

                      {selected && (
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-brand"
                        />
                      )}
                    </button>
                  );
                })}

                {filteredSystems.length === 0 && (
                  <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                    No matching systems found.
                  </p>
                )}
              </div>
            </>
          )}
        </section>

        {/* 3. SYSTEM MODULE */}
        {selectedSystem && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              number="3"
              title="Which part needs help?"
              help="Choose the closest match. It's okay if you're unsure."
            />

            {modulesLoading && (
              <p role="status" className="mt-5 text-sm text-slate-500">
                Loading available options...
              </p>
            )}

            {modulesError && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
              >
                We couldn't load the module list. You can still choose Other and
                continue.
              </p>
            )}

            {/* ALWAYS AVAILABLE OTHER OPTION */}
            <button
              type="button"
              disabled={submitting}
              aria-pressed={!moduleId}
              onClick={() => setModuleId("")}
              className={[
                "mt-5 flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition",
                !moduleId
                  ? "border-brand bg-red-50"
                  : "border-slate-200 hover:border-red-200",
              ].join(" ")}
            >
              <CircleHelp size={22} className="shrink-0 text-brand" />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  Other / I'm not sure
                </p>

                <p className="mt-1 text-xs text-slate-600">
                  No problem. You can describe the issue in your own words.
                </p>
              </div>

              {!moduleId && (
                <CheckCircle2 size={20} className="shrink-0 text-brand" />
              )}
            </button>

            {!modulesLoading && modules.length > 0 && (
              <>
                <div className="relative mt-5">
                  <Search
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    aria-label="Search system modules"
                    value={moduleSearch}
                    onChange={(event) => {
                      setModuleSearch(event.target.value);
                      setShowAllModules(false);
                    }}
                    placeholder="Search by name, e.g. results..."
                    className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-red-100"
                  />
                </div>

                <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
                  {visibleModules.map((module) => {
                    const selected = String(module.id) === moduleId;

                    return (
                      <button
                        key={module.id}
                        type="button"
                        disabled={submitting}
                        aria-pressed={selected}
                        onClick={() => setModuleId(String(module.id))}
                        className={[
                          "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left",
                          selected
                            ? "border-brand bg-red-50"
                            : "border-slate-200 hover:bg-slate-50",
                        ].join(" ")}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-slate-800">
                            {module.name}
                          </span>

                          {module.description && (
                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                              {module.description}
                            </span>
                          )}
                        </span>

                        {selected && (
                          <CheckCircle2
                            size={19}
                            className="shrink-0 text-brand"
                          />
                        )}
                      </button>
                    );
                  })}

                  {filteredModules.length === 0 && (
                    <p className="py-5 text-center text-sm text-slate-500">
                      No matching modules. You can select Other above.
                    </p>
                  )}
                </div>

                {!moduleSearch.trim() &&
                  modules.length > 6 &&
                  !showAllModules && (
                    <button
                      type="button"
                      onClick={() => setShowAllModules(true)}
                      className="mt-3 text-sm font-semibold text-brand hover:underline"
                    >
                      Show all {modules.length} modules
                    </button>
                  )}
              </>
            )}

            {!modulesLoading && !modulesError && modules.length === 0 && (
              <p className="mt-4 text-xs text-slate-500">
                No specific modules are configured yet. Other is already
                selected.
              </p>
            )}

            {firstTicketValidationError(
              validationErrors,
              "system_category_id",
            ) && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {firstTicketValidationError(
                  validationErrors,
                  "system_category_id",
                )}
              </p>
            )}
          </section>
        )}

        {/* 4. DESCRIPTION */}
        {selectedSystem && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              number="4"
              title="Tell us what happened"
              help="A simple explanation is enough. You don't need technical words."
            />

            <label
              htmlFor="ticket-description"
              className="mt-5 block text-sm font-semibold text-slate-700"
            >
              Describe your issue *
            </label>

            <textarea
              ref={descriptionRef}
              id="ticket-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setValidationErrors((previous) => ({
                  ...previous,
                  description: undefined,
                }));
              }}
              rows={6}
              maxLength={MAX_DESCRIPTION}
              disabled={submitting}
              placeholder="For example: I tried to view my examination results, but the page showed an error. I first noticed this today."
              aria-invalid={Boolean(
                firstTicketValidationError(validationErrors, "description"),
              )}
              className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-7 text-slate-900 outline-none transition focus:border-brand focus:ring-4 focus:ring-red-100 disabled:bg-slate-50"
            />

            <div className="mt-2 flex justify-between gap-3">
              <p className="text-xs text-slate-500">
                Helpful details: what you were trying to do and what appeared on
                screen.
              </p>

              <span className="shrink-0 text-xs text-slate-400">
                {description.length}/{MAX_DESCRIPTION}
              </span>
            </div>

            {firstTicketValidationError(validationErrors, "description") && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {firstTicketValidationError(validationErrors, "description")}
              </p>
            )}
          </section>
        )}

        {/* 5. ATTACHMENTS */}
        {selectedSystem && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <SectionHeading
              number="5"
              title="Add a screenshot or document"
              help="Optional — attach a file only if it helps explain the problem."
            />

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={extensions.map((extension) => `.${extension}`).join(",")}
              onChange={handleFileInput}
              className="sr-only"
              aria-label="Choose ticket attachments"
            />

            <div
              onDragOver={(event) => {
                event.preventDefault();
                if (!submitting) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={[
                "mt-5 rounded-2xl border-2 border-dashed p-6 text-center transition",
                dragging
                  ? "border-brand bg-red-50"
                  : "border-slate-300 bg-slate-50",
              ].join(" ")}
            >
              <UploadCloud size={32} className="mx-auto text-slate-400" />

              <p className="mt-3 text-sm font-semibold text-slate-800">
                Add images or documents
              </p>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Drag files here, or choose them from your device.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting || files.length >= maxFiles}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-red-200 hover:text-brand disabled:opacity-50"
              >
                <Plus size={16} />
                Choose files
              </button>

              <p className="mt-3 text-xs text-slate-500">
                Up to {maxFiles} files · Each smaller than 2 MB
              </p>

              <p className="mt-1 text-xs text-slate-400">
                JPG, PNG, WebP, PDF, Word, Excel
              </p>
            </div>

            {(fileError ||
              firstTicketValidationError(validationErrors, "attachments") ||
              firstTicketValidationError(
                validationErrors,
                "attachments.0",
              )) && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {fileError ||
                  firstTicketValidationError(validationErrors, "attachments") ||
                  firstTicketValidationError(validationErrors, "attachments.0")}
              </p>
            )}

            {files.length > 0 && (
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700">
                    Selected files
                  </p>

                  <span className="text-xs text-slate-500">
                    {files.length}/{maxFiles}
                  </span>
                </div>

                {files.map((file) => (
                  <FilePreview
                    key={fileKey(file)}
                    file={file}
                    disabled={submitting}
                    onRemove={() => {
                      setFiles((previous) =>
                        previous.filter(
                          (item) => fileKey(item) !== fileKey(file),
                        ),
                      );
                      setFileError("");
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* SUBMIT */}
        {selectedSystem && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Ready to send your request?
                </p>

                <p className="mt-1 text-xs leading-6 text-slate-500">
                  We'll automatically assign the initial Open status and Medium
                  priority.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={primaryButton}
              >
                <Send size={18} />
                {submitting ? "Submitting your ticket..." : "Submit ticket"}
              </button>
            </div>
          </div>
        )}
      </form>

      <p className="text-center text-xs text-slate-400">
        USJ CITS Desk — University of Sri Jayewardenepura
      </p>
    </div>
  );
}
