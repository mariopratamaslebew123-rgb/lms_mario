"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "../globals.css";

type Role =
  | "SISWA"
  | "GURU"
  | "ADMIN"
  | "KEPALA_SEKOLAH"
  | "KURIKULUM";

function MailIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z" />
      <path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="m7 15 3-4 3 2 5-7" />
    </svg>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }

  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 3 18 18" />
      <path d="M10.6 6.2A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.7" />
      <path d="M6.6 6.7C3.8 8.4 2.5 12 2.5 12s3.5 6 9.5 6c1.3 0 2.5-.3 3.5-.7" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const role: Role = "SISWA";

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            role,
            rememberMe,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Email atau password salah."
        );
        return;
      }

      const userRole =
        data.user?.role || role;

      if (userRole === "ADMIN") {
        router.push("/admin");
      } else if (userRole === "GURU") {
        router.push("/guru");
      } else if (
        userRole === "SISWA" ||
        userRole === "MURID"
      ) {
        router.push("/murid");
      } else if (
        userRole === "KEPALA_SEKOLAH"
      ) {
        router.push("/kepala-sekolah");
      } else if (
        userRole === "KURIKULUM"
      ) {
        router.push("/kurikulum");
      } else {
        setError(
          "Role pengguna tidak dikenali."
        );
      }
    } catch (err) {
      console.error(err);

      setError(
        "Terjadi kesalahan pada server. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleForgotPassword() {
    alert(
      "Silakan hubungi administrator untuk mengatur ulang password."
    );
  }

  function handleSupport() {
    alert(
      "Silakan hubungi IT Support untuk mendapatkan bantuan."
    );
  }

  return (
    <main className="login-page">

      {/* Background */}
      <div className="login-glow" />

      {/* Main */}
      <section className="login-content">

        {/* =========================================
            LEFT SIDE
        ========================================= */}

        <div className="brand-panel">

          <div className="brand-copy">

            <h1>indonesia pintar</h1>

            <p>
              Platform pembelajaran digital
              terintegrasi yang mempertemukan
              guru, siswa, dan admin dalam satu
              ekosistem yang cerdas dan efisien.
            </p>

          </div>


          {/* Info Cards */}

          <div className="info-grid">

            {/* Kurikulum */}

            <div className="info-card">

              <div className="info-icon orange">
                <SparkleIcon />
              </div>

              <div className="info-text">

                <span>Kurikulum</span>

                <strong>
                  Terstandar
                </strong>

              </div>

            </div>


            {/* Progress */}

            <div className="info-card">

              <div className="info-icon blue">
                <ChartIcon />
              </div>

              <div className="info-text">

                <span>Progress</span>

                <strong>
                  Real-time
                </strong>

              </div>

            </div>

          </div>

        </div>


        {/* =========================================
            RIGHT SIDE
        ========================================= */}

        <div className="login-panel">

          <div className="login-card">

            {/* Header */}

            <div className="login-header">

              <h2>
                Selamat Datang
              </h2>

              <p>
                Silakan pilih peran dan masuk
                ke akun Anda
              </p>

            </div>


            {/* Form */}

            <form
              className="login-form"
              onSubmit={handleLogin}
            >

              


              {/* Email */}

              <div className="field-group">

                <label
                  htmlFor="email"
                  className="field-label"
                >
                  Email atau Username
                </label>

                <div className="input-wrapper">

                  <span className="input-icon">
                    <MailIcon />
                  </span>

                  <input
                    id="email"
                    type="text"
                    value={email}
                    onChange={(e) =>
                      setEmail(
                        e.target.value
                      )
                    }
                    placeholder="Masukkan email anda"
                    autoComplete="username"
                    required
                  />

                </div>

              </div>


              {/* Password */}

              <div className="field-group">

                <div className="password-label">

                  <label
                    htmlFor="password"
                    className="field-label"
                  >
                    Kata Sandi
                  </label>

                  <button
                    type="button"
                    className="forgot-button"
                    onClick={
                      handleForgotPassword
                    }
                  >
                    Lupa Kata Sandi?
                  </button>

                </div>


                <div className="input-wrapper">

                  <span className="input-icon">
                    <LockIcon />
                  </span>

                  <input
                    id="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(
                        e.target.value
                      )
                    }
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="eye-button"
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    <EyeIcon
                      open={showPassword}
                    />
                  </button>

                </div>

              </div>


              {/* Error */}

              {error && (
                <div
                  className="login-error"
                  role="alert"
                >
                  {error}
                </div>
              )}


              {/* Remember */}

              <label className="remember-me">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(
                      e.target.checked
                    )
                  }
                />

                <span>
                  Ingat saya untuk 30 hari
                </span>

              </label>


              {/* Submit */}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="button-spinner" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <span>
                      Masuk ke Dashboard
                    </span>

                    <span className="arrow">
                      →
                    </span>
                  </>
                )}

              </button>


              {/* Support */}

              <p className="support-text">

                Kesulitan mengakses?

                {" "}

                <button
                  type="button"
                  onClick={handleSupport}
                >
                  Hubungi IT Support
                </button>

              </p>

            </form>

          </div>

        </div>

      </section>


      {/* =========================================
          FOOTER
      ========================================= */}

      <footer className="login-footer">

        <span>
          © 2026 Privilege E-Learning
        </span>

        <button type="button">
          Kebijakan Privasi
        </button>

        <button type="button">
          Syarat &amp; Ketentuan
        </button>

      </footer>

    </main>
  );
}