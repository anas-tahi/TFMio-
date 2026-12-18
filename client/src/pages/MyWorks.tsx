import { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../store/auth";
import { useT } from "../lib/i18n";
import { useUI } from "../store/ui";

interface WorkItem {
  _id: string;
  myRole: "student" | "tutor" | "jury";
  stage: string;
  student: { fullName: string; email: string };
  tutor: { fullName: string };
  topic: { title: string };
  defense?: { date?: string; time?: string; room?: string };
  grade?: { finalGrade?: number };
  gradeReleased?: boolean;
  gradeLabel?: "Aprobado" | "Suspenso" | null;
}

const linkPrimary =
  "inline-block text-xs px-4 py-2 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 transition";
const linkSecondary =
  "inline-block text-xs px-4 py-2 rounded-lg border border-brand text-brand font-medium hover:bg-brand-light transition";

export default function MyWorks() {
  const t = useT();
  const lang = useUI((s) => s.lang);
  const user = useAuth((s) => s.user);
  const [works, setWorks] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isStudent = user?.role === "student";

  useEffect(() => {
    api
      .get<{ works: WorkItem[] }>("/works/mine")
      .then((res) => setWorks(res.data.works))
      .catch(() => setError(t("myWorks.loadError")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isStudent ? t("myWorks.titleStudent") : t("myWorks.titleOther")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isStudent ? t("myWorks.subtitleStudent") : t("myWorks.subtitleOther")}
          </p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("common.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && works.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            {t("myWorks.empty")}
          </div>
        )}

        <div className="space-y-3">
          {works.map((w) => {
            const canOpenDocs = w.myRole === "student" || w.myRole === "tutor";
            const canChat = w.myRole === "student" || w.myRole === "tutor";
            const canGrade =
              (w.myRole === "tutor" || w.myRole === "jury") &&
              (w.stage === "defense_ready" || w.stage === "defended");

            const finalGrade = w.grade?.finalGrade;
            const passed = w.gradeLabel === "Aprobado";

            return (
              <div key={w._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{w.topic.title}</div>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-brand-light text-brand-dark font-medium whitespace-nowrap">
                    {t((`role.${w.myRole}` as Parameters<typeof t>[0]))}
                  </span>
                </div>

                <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {t("myWorks.studentLabel")}: <span className="text-slate-700 dark:text-slate-300">{w.student.fullName}</span> · {t("myWorks.tutorLabel")}:{" "}
                  <span className="text-slate-700 dark:text-slate-300">{w.tutor.fullName}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {t((`stage.${w.stage}` as Parameters<typeof t>[0])) ?? w.stage}
                  </span>
                  {w.defense?.date && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t("myWorks.defenseLabel")}: {new Date(w.defense.date).toLocaleDateString(lang === "es" ? "es-ES" : "en-US")}
                      {w.defense.time ? ` · ${w.defense.time}` : ""}
                      {w.defense.room ? ` · ${w.defense.room}` : ""}
                    </span>
                  )}
                </div>

                {/* Student: waiting for the coordinator to publish */}
                {w.stage === "graded" && w.myRole === "student" && !w.gradeReleased && (
                  <div className="mt-3 text-sm bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                    {t("myWorks.gradedWaiting")}
                  </div>
                )}

                {/* Student: grade published */}
                {w.stage === "graded" && w.myRole === "student" && w.gradeReleased && finalGrade !== undefined && (
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm bg-brand-light text-brand-dark rounded-lg px-3 py-2">
                    <span>
                      {t("common.finalGrade")}: <strong>{finalGrade.toFixed(2)} / 10</strong>
                    </span>
                    {w.gradeLabel && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300"
                        }`}
                      >
                        {passed ? t("common.passed") : t("common.failed")}
                      </span>
                    )}
                  </div>
                )}

                {/* Tutor / jury: always see the computed grade, with its publication status */}
                {w.stage === "graded" && w.myRole !== "student" && finalGrade !== undefined && (
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2">
                    <span>
                      {t("common.finalGrade")}: <strong>{finalGrade.toFixed(2)} / 10</strong>
                      {w.gradeLabel ? ` · ${w.gradeLabel === "Aprobado" ? t("common.passed") : t("common.failed")}` : ""}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {w.gradeReleased ? t("myWorks.published") : t("myWorks.pendingPublish")}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-4">
                  {canOpenDocs && (
                    <a href={`/works/${w._id}/documents`} className={linkPrimary}>
                      {t("common.documents")}
                    </a>
                  )}
                  {canChat && (
                    <a href={`/chat/${w._id}`} className={linkSecondary}>
                      {t("common.messages")}
                    </a>
                  )}
                  {canGrade && (
                    <a href={`/works/${w._id}/grade`} className={linkPrimary}>
                      {t("common.grade")}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}