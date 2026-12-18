import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useUI } from "../store/ui";
import api from "../lib/api";
import { useT, type TranslationKey } from "../lib/i18n";

type Phase = "none" | "waiting" | "reminder" | "overdue";
type PanelKind = "extend" | "close";

interface MissingGrader {
  id: string;
  name: string;
  role: "tutor" | "jury";
}

interface PendingItem {
  workId: string;
  studentName: string;
  tutorName: string;
  defenseDate?: string;
  deadline: string | null;
  phase: Phase;
  extraDays: number;
  receivedCount: number;
  missing: MissingGrader[];
}

interface Notice {
  text: string;
  showGradesLink?: boolean;
}

const MAX_EXTRA_DAYS = 30;
const MIN_REASON = 10;
const MAX_REASON = 500;

const phaseBadge: Record<Phase, { labelKey: TranslationKey; className: string }> = {
  overdue: { labelKey: "pendingGrades.phaseOverdue", className: "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400" },
  reminder: { labelKey: "pendingGrades.phaseReminder", className: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" },
  waiting: { labelKey: "pendingGrades.phaseWaiting", className: "bg-emerald-50 text-emerald-700" },
  none: { labelKey: "pendingGrades.phaseNone", className: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400" },
};

/** Dates are stored in UTC, so they are shown in UTC to keep the same day. */
function formatDay(iso: string | null | undefined, locale: "es-ES" | "en-US"): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function errorText(err: unknown, fallback: string): string {
  return (
    (err as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback
  );
}

export default function PendingGrades() {
  const t = useT();
  const lang = useUI((s) => s.lang);
  const locale = lang === "es" ? "es-ES" : "en-US";
  const [items, setItems] = useState<PendingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const [panel, setPanel] = useState<Record<string, PanelKind | null>>({});
  const [daysInput, setDaysInput] = useState<Record<string, string>>({});
  const [reasonInput, setReasonInput] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [cardError, setCardError] = useState<Record<string, string>>({});

  async function load() {
    try {
      const res = await api.get<{ works: PendingItem[] }>("/pending-grades");
      setItems(res.data.works);
      setLoadError("");
    } catch {
      setLoadError(t("pendingGrades.loadError"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function togglePanel(id: string, kind: PanelKind) {
    setCardError((e) => ({ ...e, [id]: "" }));
    setPanel((p) => ({ ...p, [id]: p[id] === kind ? null : kind }));
  }

  async function handleExtend(item: PendingItem) {
    const id = item.workId;
    const days = Number((daysInput[id] ?? "7").trim());

    if (!Number.isInteger(days) || days < 1 || days > MAX_EXTRA_DAYS) {
      setCardError((e) => ({
        ...e,
        [id]: t("pendingGrades.extendDaysError").replace("{0}", String(MAX_EXTRA_DAYS)),
      }));
      return;
    }

    setBusy((b) => ({ ...b, [id]: true }));
    setCardError((e) => ({ ...e, [id]: "" }));
    try {
      const res = await api.patch<{
        extraDays: number;
        deadline: string;
        phase: Phase;
        notified: number;
      }>(`/pending-grades/${id}/extend`, { days });

      setNotice({
        text: t("pendingGrades.extendNotice")
          .replace("{0}", item.studentName)
          .replace("{1}", formatDay(res.data.deadline, locale))
          .replace("{2}", String(res.data.notified))
          .replace("{3}", res.data.notified === 1 ? t("pendingGrades.person") : t("pendingGrades.people")),
      });
      setPanel((p) => ({ ...p, [id]: null }));
      await load();
    } catch (err) {
      setCardError((e) => ({ ...e, [id]: errorText(err, t("pendingGrades.extendError")) }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  async function handleClose(item: PendingItem) {
    const id = item.workId;
    const reason = (reasonInput[id] ?? "").trim();

    if (reason.length < MIN_REASON) {
      setCardError((e) => ({
        ...e,
        [id]: t("pendingGrades.reasonTooShort").replace("{0}", String(MIN_REASON)),
      }));
      return;
    }
    if (reason.length > MAX_REASON) {
      setCardError((e) => ({
        ...e,
        [id]: t("pendingGrades.reasonTooLong").replace("{0}", String(MAX_REASON)),
      }));
      return;
    }

    setBusy((b) => ({ ...b, [id]: true }));
    setCardError((e) => ({ ...e, [id]: "" }));
    try {
      const res = await api.post<{ finalGrade: number; missing: string[]; receivedCount: number }>(
        `/pending-grades/${id}/close`,
        { reason }
      );

      setItems((prev) => prev.filter((w) => w.workId !== id));
      setNotice({
        text: t("pendingGrades.closeNotice")
          .replace("{0}", item.studentName)
          .replace("{1}", res.data.finalGrade.toFixed(2))
          .replace("{2}", String(res.data.receivedCount))
          .replace("{3}", res.data.receivedCount === 1 ? t("pendingGrades.evaluation") : t("pendingGrades.evaluations")),
        showGradesLink: true,
      });
    } catch (err) {
      setCardError((e) => ({ ...e, [id]: errorText(err, t("pendingGrades.closeError")) }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  const primaryButton =
    "text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition disabled:opacity-60";
  const outlineButton =
    "text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition disabled:opacity-40 disabled:cursor-not-allowed";
  const plainButton =
    "text-xs px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 dark:hover:bg-slate-700 transition";

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("pendingGrades.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("pendingGrades.subtitle")}
          </p>
        </div>

        {notice && (
          <div className="mb-4 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {notice.text}{" "}
            {notice.showGradesLink && (
              <Link to="/coordinator/grades" className="font-medium underline">
                {t("pendingGrades.goToGrades")}
              </Link>
            )}
          </div>
        )}

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {loadError && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {loadError}
          </div>
        )}

        {!loading && !loadError && items.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            {t("pendingGrades.empty")}
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => {
            const id = item.workId;
            const badge = phaseBadge[item.phase];
            const total = item.receivedCount + item.missing.length;
            const open = panel[id] ?? null;
            const isBusy = Boolean(busy[id]);
            const canClose = item.receivedCount > 0;

            return (
              <div key={id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.studentName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {t("pendingGrades.tutorLabel")} {item.tutorName} · {t("pendingGrades.defenseLabel")} {formatDay(item.defenseDate, locale)}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${badge.className}`}
                  >
                    {t(badge.labelKey)}
                  </span>
                </div>

                <div className="mt-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div>
                    {t("pendingGrades.gradingDeadline")}{" "}
                    <span className="text-slate-800 dark:text-slate-100">{formatDay(item.deadline, locale)}</span>
                    {item.extraDays > 0 && (
                      <span className="text-slate-400 dark:text-slate-500"> {t("pendingGrades.extraDaysNote").replace("{0}", String(item.extraDays))}</span>
                    )}
                  </div>
                  <div>
                    {t("pendingGrades.gradesReceived")}{" "}
                    <span className="text-slate-800 dark:text-slate-100">
                      {item.receivedCount} {t("pendingGrades.of")} {total}
                    </span>
                  </div>
                  {item.missing.length > 0 && (
                    <div>
                      {t("pendingGrades.missing")}{" "}
                      <span className="text-slate-800 dark:text-slate-100">
                        {item.missing
                          .map((m) => `${m.name} (${m.role === "tutor" ? t("pendingGrades.tutor") : t("pendingGrades.jury")})`)
                          .join(", ")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => togglePanel(id, "extend")}
                    disabled={isBusy}
                    className={primaryButton}
                  >
                    {t("pendingGrades.giveMoreDays")}
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePanel(id, "close")}
                    disabled={isBusy || !canClose}
                    className={outlineButton}
                  >
                    {t("pendingGrades.closeWithReceived")}
                  </button>
                </div>

                {!canClose && (
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                    {t("pendingGrades.noGradesYet")}
                  </div>
                )}

                {open === "extend" && (
                  <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                      {t("pendingGrades.extraDaysLabel").replace("{0}", String(MAX_EXTRA_DAYS))}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={MAX_EXTRA_DAYS}
                        value={daysInput[id] ?? "7"}
                        onChange={(e) => setDaysInput((d) => ({ ...d, [id]: e.target.value }))}
                        className="w-24 text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => handleExtend(item)}
                        disabled={isBusy}
                        className={primaryButton}
                      >
                        {isBusy ? t("pendingGrades.extending") : t("pendingGrades.extendDeadline")}
                      </button>
                      <button type="button" onClick={() => togglePanel(id, "extend")} className={plainButton}>
                        {t("pendingGrades.cancel")}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                      {t("pendingGrades.extendHint")}
                    </p>
                  </div>
                )}

                {open === "close" && (
                  <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                      {t("pendingGrades.closeExplain")}
                    </p>
                    <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("pendingGrades.closeReasonLabel")}</label>
                    <textarea
                      rows={3}
                      value={reasonInput[id] ?? ""}
                      onChange={(e) => setReasonInput((r) => ({ ...r, [id]: e.target.value }))}
                      placeholder={t("pendingGrades.closeReasonPlaceholder")}
                      className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2"
                    />
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 text-right mb-2">
                      {(reasonInput[id] ?? "").length} / {MAX_REASON}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleClose(item)}
                        disabled={isBusy}
                        className={primaryButton}
                      >
                        {isBusy ? t("pendingGrades.closing") : t("pendingGrades.closeAndCompute")}
                      </button>
                      <button type="button" onClick={() => togglePanel(id, "close")} className={plainButton}>
                        {t("pendingGrades.cancel")}
                      </button>
                    </div>
                  </div>
                )}

                {cardError[id] && (
                  <div className="mt-3 text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
                    {cardError[id]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}