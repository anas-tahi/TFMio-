import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../store/auth";
import { useT } from "../lib/i18n";

export default function Activate() {
  const t = useT();
  const navigate = useNavigate();
  const setToken = useAuth((s) => s.setToken);

  const [step, setStep] = useState<"verify" | "password">("verify");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [fullName, setFullName] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post<{ fullName: string; role: string }>("/auth/activate/verify", {
        email,
        code,
      });
      setFullName(res.data.fullName);
      setStep("password");
    } catch (err: any) {
      setError(err?.response?.data?.message || t("activate.verifyCodeError"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError(t("activate.passwordTooShort"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("activate.passwordMismatch"));
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<{ token: string }>("/auth/activate/complete", {
        email,
        code,
        password,
      });
      setToken(res.data.token);
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.message || t("activate.activateError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#0f0a0b] px-4 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand/30 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-32 -left-16 w-[28rem] h-[28rem] bg-brand-dark/60 rounded-full blur-3xl animate-float-slow" />
      </div>

      <div className="relative w-full max-w-sm animate-fade-in-up">
        <div className="text-center mb-6">
          <div className="text-3xl font-bold text-white tracking-tight">
            TFE<span className="text-brand">studio</span>
          </div>
          <div className="text-xs text-white/60 mt-1">{t("activate.subtitle")}</div>
        </div>

        <div className="bg-white/95 backdrop-blur rounded-2xl border border-white/20 p-6 shadow-2xl">
          {step === "verify" && (
            <form onSubmit={handleVerify} className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("activate.emailLabel")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
                  placeholder="nombre.apellido@correo.ugr.es"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("activate.codeLabel")}</label>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 tracking-widest transition focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
                  placeholder="123456"
                  maxLength={6}
                  required
                />
              </div>

              {error && (
                <div className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2 animate-fade-in">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full text-xs px-4 py-2.5 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all"
              >
                {loading ? t("activate.verifying") : t("activate.verify")}
              </button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleSetPassword} className="space-y-3 animate-fade-in">
              <div className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                {t("activate.greeting")} <strong>{fullName}</strong>. {t("activate.createPasswordPrompt")}
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("activate.newPassword")}</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
                  required
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">{t("activate.confirmPassword")}</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand"
                  required
                />
              </div>

              {error && (
                <div className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2 animate-fade-in">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full text-xs px-4 py-2.5 rounded-lg bg-brand-dark text-white font-medium hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition-all"
              >
                {loading ? t("activate.saving") : t("activate.createAndEnter")}
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-4">
          <a href="/login" className="text-xs text-white/70 hover:text-white font-medium transition">
            {t("activate.alreadyHavePassword")}
          </a>
        </div>
      </div>
    </div>
  );
}