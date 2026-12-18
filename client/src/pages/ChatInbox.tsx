import { useEffect, useState } from "react";
import api from "../lib/api";
import { useT } from "../lib/i18n";

interface PersonRef {
  fullName: string;
}
interface TopicRef {
  title: string;
}

interface ChatItem {
  work: {
    _id: string;
    student: PersonRef;
    tutor: PersonRef;
    topic: TopicRef;
  };
  unreadCount: number;
}

export default function ChatInbox() {
  const t = useT();
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<{ chats: ChatItem[] }>("/messages")
      .then((res) => setChats(res.data.chats))
      .catch(() => setError(t("chatInbox.loadError")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{t("chatInbox.title")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t("chatInbox.subtitle")}</p>
        </div>

        {loading && <div className="text-sm text-slate-500 dark:text-slate-400">{t("chatInbox.loading")}</div>}
        {error && (
          <div className="text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {!loading && !error && chats.length === 0 && (
          <div className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            {t("chatInbox.empty")}
          </div>
        )}

        <div className="space-y-2">
          {chats.map((c) => (
            <a
              key={c.work._id}
              href={`/chat/${c.work._id}`}
              className="block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 hover:border-brand transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {c.work.student.fullName} · {c.work.tutor.fullName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.work.topic.title}</div>
                </div>
                {c.unreadCount > 0 && (
                  <span className="bg-brand-dark text-white text-[10px] font-semibold w-5 h-5 rounded-full flex items-center justify-center">
                    {c.unreadCount}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
} 