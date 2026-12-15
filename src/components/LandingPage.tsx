import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Leaf, Camera, Network, BarChart3, FileText, Cloud, Mail, Eye, EyeOff, User, Phone, Lock, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import React from "react";
import { saveStoredUser } from "../lib/auth-client";

// Force localhost:5000 untuk development
const API_URL = (import.meta as any).env?.VITE_API_URL || "";

interface LandingPageProps {
  onLogin: () => void;
  showLoginDialog: boolean;
  setShowLoginDialog: (show: boolean) => void;
}

interface TeamMember {
  name: string;
  role: string;
  expertise: string;
  avatar: string;
  color: string;
  photo?: string;
}

function LandingTeamMemberCard({ member }: { member: TeamMember }) {
  const [imageError, setImageError] = useState(false);

  return (
    <Card className="group hover:shadow-xl pv-card-lift border-gray-200 bg-white">
      <CardContent className="p-6 text-center">
        <div className="relative w-24 h-24 mx-auto mb-4 pv-icon-scale">
          <div className={`w-24 h-24 ${member.color} rounded-full flex items-center justify-center text-white text-2xl overflow-hidden border-4 border-white shadow-lg relative`}>
            {member.photo && !imageError ? (
              <img
                src={member.photo}
                alt={member.name}
                width={96}
                height={96}
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  objectPosition: 'center 25%',
                }}
                onError={() => setImageError(true)}
                loading="lazy"
              />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center z-10">{member.avatar}</span>
            )}
          </div>
        </div>
        <h3 className="text-gray-900 mb-1 font-semibold">{member.name}</h3>
        <p className="pv-text-green font-medium mb-1">{member.role}</p>
        <p className="text-gray-600 text-sm">{member.expertise}</p>
      </CardContent>
    </Card>
  );
}

export default function LandingPage({ onLogin, showLoginDialog, setShowLoginDialog }: LandingPageProps) {
  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Registration state
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState("login");

  // Forgot password state
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Pantau parameter URL (?login=1 atau ?forgot=1) saat komponen mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('login') === '1' || params.get('login') === 'true') {
      setShowLoginDialog(true);
      setForgotMode(false);
      setActiveTab("login");
      const email = params.get('email');
      if (email) {
        setLoginEmail(email);
      }
    } else if (params.get('forgot') === '1' || params.get('forgot') === 'true') {
      setShowLoginDialog(true);
      setForgotMode(true);
    }
  }, [setShowLoginDialog]);

  // Sinkronkan tab dan form jika dialog login dibuka dari luar
  useEffect(() => {
    if (showLoginDialog) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('login') === '1' || params.get('login') === 'true') {
        setForgotMode(false);
        setActiveTab("login");
        const email = params.get('email');
        if (email) {
          setLoginEmail(email);
        }
      }
    }
  }, [showLoginDialog]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Username atau email dan kata sandi wajib diisi");
      return;
    }

    const loginData = {
      username: loginEmail.trim(),
      password: loginPassword
    };

    setLoginLoading(true);
    fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(loginData)
    })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || `Gagal masuk (HTTP ${response.status})`);
        }
        return data;
      })
      .then(data => {
        setLoginLoading(false);
        if (data.message || data.user_id) {
          try {
            saveStoredUser(data);
          } catch (err) {
            setLoginError("Respons login tidak valid. Silakan coba lagi.");
            return;
          }
          onLogin();
          setLoginEmail("");
          setLoginPassword("");
        } else if (data.error) {
          setLoginError(data.error);
        }
      })
      .catch(error => {
        setLoginLoading(false);
        console.error('Login error:', error);
        setLoginError(
          error instanceof Error && error.message && !error.message.includes('Failed to fetch')
            ? error.message
            : `Koneksi ke server gagal. Pastikan backend running di ${API_URL}`
        );
      });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess(false);

    if (!registerName || !registerEmail || !registerPassword || !registerConfirmPassword) {
      setRegisterError("Semua field wajib diisi");
      return;
    }

    if (!registerEmail.includes("@")) {
      setRegisterError("Format email tidak valid");
      return;
    }

    if (registerPassword.length < 8) {
      setRegisterError("Kata sandi minimal 8 karakter");
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      setConfirmPasswordTouched(true);
      setRegisterError("Kata sandi dan konfirmasi kata sandi tidak cocok");
      return;
    }

    if (!acceptTerms) {
      setRegisterError("Anda harus menyetujui syarat dan ketentuan");
      return;
    }

    const registerData = {
      nama: registerName,
      email: registerEmail,
      username: registerEmail.split('@')[0],
      phone: registerPhone || null,
      password: registerPassword,
      acceptTerms: true
    };

    setRegisterLoading(true);
    fetch(`${API_URL}/api/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(registerData)
    })
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.error || `Gagal mendaftar (HTTP ${response.status})`);
        }
        return data;
      })
      .then(data => {
        setRegisterLoading(false);
        if (data.message) {
          setRegisterSuccess(true);
          setTimeout(() => {
            setActiveTab("login");
            setLoginEmail(registerEmail);
            setRegisterName("");
            setRegisterEmail("");
            setRegisterPhone("");
            setRegisterPassword("");
            setRegisterConfirmPassword("");
            setConfirmPasswordTouched(false);
            setAcceptTerms(false);
            setRegisterSuccess(false);
          }, 2000);
        } else if (data.error) {
          setRegisterError(data.error);
        }
      })
      .catch(error => {
        setRegisterLoading(false);
        console.error('Registration error:', error);
        setRegisterError(
          error instanceof Error && error.message && !error.message.includes('Failed to fetch')
            ? error.message
            : `Koneksi ke server gagal. Pastikan backend running di ${API_URL}`
        );
      });
  };

  const handleForgotPassword = () => {
    setForgotMode(true);
    setForgotError("");
    setForgotSuccess(false);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError("");
    setForgotSuccess(false);

    if (!forgotEmail || !forgotEmail.includes("@")) {
      setForgotError("Masukkan email yang valid.");
      return;
    }

    setForgotLoading(true);
    fetch(`${API_URL}/api/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ email: forgotEmail }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Gagal mengirim tautan reset (HTTP ${res.status})`);
        }
        return data;
      })
      .then((data) => {
        setForgotLoading(false);
        if (data.message) {
          setForgotSuccess(true);
        } else if (data.error) {
          setForgotError(data.error);
        }
      })
      .catch((error) => {
        setForgotLoading(false);
        setForgotError(
          error instanceof Error && error.message && !error.message.includes('Failed to fetch')
            ? error.message
            : `Koneksi ke server gagal. Pastikan backend running di ${API_URL}`
        );
      });
  };

  const handleDialogOpenChange = (open: boolean) => {
    setShowLoginDialog(open);
    if (!open) {
      setLoginEmail("");
      setLoginPassword("");
      setLoginError("");
      setLoginLoading(false);
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPhone("");
      setRegisterPassword("");
      setRegisterConfirmPassword("");
      setConfirmPasswordTouched(false);
      setRegisterError("");
      setRegisterSuccess(false);
      setRegisterLoading(false);
      setAcceptTerms(false);
      setActiveTab("login");
      setForgotMode(false);
      setForgotEmail("");
      setForgotError("");
      setForgotSuccess(false);
    }
  };

  const confirmMismatch =
    confirmPasswordTouched &&
    registerConfirmPassword.length > 0 &&
    registerPassword !== registerConfirmPassword;

  const confirmMatch =
    confirmPasswordTouched &&
    registerConfirmPassword.length > 0 &&
    registerPassword === registerConfirmPassword;

  const teamMembers: TeamMember[] = [
    {
      name: "Daffa Maulana KAL",
      role: "Project Manager",
      expertise: "Backend Developer",
      avatar: "DM",
      color: "bg-gradient-to-br from-[#2ECC71] to-[#27AE60]",
      photo: "/images/team/daffa.jpeg"
    },
    {
      name: "Aisyah Putri Harmelia",
      role: "Frontend Developer",
      expertise: "Data Analyst",
      avatar: "AP",
      color: "bg-gradient-to-br from-[#F39C12] to-[#E67E22]",
      photo: "/images/team/ais.jpeg"
    },
    {
      name: "Refael Tresia Sibarani",
      role: "System Analyst",
      expertise: "Requirement Engineer",
      avatar: "RT",
      color: "bg-gradient-to-br from-[#2ECC71] to-[#F39C12]",
      photo: "/images/team/refa.jpeg"
    },
    {
      name: "Imam Yanif",
      role: "Database Analyst",
      expertise: "Deployment Specialist",
      avatar: "IY",
      color: "bg-gradient-to-br from-[#E67E22] to-[#D35400]",
      photo: "/images/team/imam.jpeg"
    }
  ];

  const features = [
    {
      icon: <Camera className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-green",
      title: "Deteksi Otomatis",
      description: "Mendeteksi penyakit daun jeruk menggunakan Machine Learning dengan akurasi tinggi"
    },
    {
      icon: <Network className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-amber",
      title: "Integrasi IoT",
      description: "Sensor warna dan kamera terintegrasi untuk mendeteksi secara real-time"
    },
    {
      icon: <BarChart3 className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-blue",
      title: "Dashboard",
      description: "Visualisasi data sensor dan hasil deteksi dalam satu dashboard"
    },
    {
      icon: <FileText className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-purple",
      title: "Artikel & Edukasi",
      description: "Panduan lengkap tentang penyakit tanaman dan cara penanganannya"
    },
    {
      icon: <Cloud className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-teal",
      title: "Ekspor Laporan",
      description: "Unduh laporan deteksi dalam format Excel atau PDF"
    },
    {
      icon: <Leaf className="w-8 h-8" aria-hidden="true" />,
      badgeClass: "pv-icon-brand",
      title: "Real-time Analysis",
      description: "Analisis cepat dengan waktu respon kurang dari 3 detik"
    }
  ];

  const highlights = [
    { value: "85%+", label: "Target Akurasi Model ML", accentClass: "pv-text-green" },
    { value: "< 3 dtk", label: "Waktu Respon Analisis", accentClass: "pv-text-amber" },
    { value: "Real-time", label: "Integrasi Sensor & Kamera IoT", accentClass: "pv-text-blue" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-green-50 relative overflow-hidden">
      {/* Decorative Orange Elements */}
      <div aria-hidden="true" className="fixed top-20 right-10 w-32 h-32 orange-slice opacity-5 pointer-events-none" />
      <div aria-hidden="true" className="fixed bottom-32 left-10 w-24 h-24 orange-slice opacity-5 pointer-events-none" />
      <div aria-hidden="true" className="fixed top-1/2 right-1/4 w-16 h-16 orange-slice opacity-5 pointer-events-none" />

      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only pv-skip-link"
      >
        Langsung ke konten utama
      </a>

      {/* Login & Registration Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader className="text-center">
            <DialogTitle className="sr-only">Masuk atau daftar PlantVision</DialogTitle>
            <div className="flex items-center justify-center mb-2">
              <img
                src="/images/plantvision-logo.png"
                alt="PlantVision Logo"
                width={160}
                height={64}
                className="h-16 w-auto"
                {...({ fetchpriority: "low" } as any)}
              />
            </div>
            <DialogDescription>
              Platform IoT & Machine Learning untuk deteksi penyakit daun jeruk
            </DialogDescription>
          </DialogHeader>

          {forgotMode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setForgotError("");
                    setForgotSuccess(false);
                  }}
                  className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900 pv-focus-ring"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Kembali ke Masuk
                </button>
              </div>

              {forgotSuccess ? (
                <div className="text-center space-y-3 py-4" aria-live="polite">
                  <div className="flex items-center justify-center w-14 h-14 mx-auto bg-green-100 rounded-full">
                    <CheckCircle2 className="w-8 h-8 pv-text-green" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Email Terkirim</h3>
                  <p className="text-sm text-gray-600">
                    Jika email <span className="font-medium text-gray-800">{forgotEmail}</span> terdaftar,
                    kami telah mengirim tautan untuk mengatur ulang kata sandi Anda. Silakan cek inbox
                    Anda (atau folder spam). Tautan berlaku 15 menit.
                  </p>
                  <Button
                    type="button"
                    className="pv-btn-primary h-10"
                    onClick={() => {
                      setForgotMode(false);
                      setForgotSuccess(false);
                      setForgotEmail("");
                    }}
                  >
                    Kembali ke Masuk
                  </Button>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <h3 className="text-lg font-semibold text-gray-900">Lupa Kata Sandi</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang
                      kata sandi Anda.
                    </p>
                  </div>

                  <div aria-live="polite">
                    {forgotError && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{forgotError}</span>
                      </div>
                    )}
                  </div>

                  <form onSubmit={handleForgotSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="forgot-email" className="flex items-center gap-2">
                        <Mail className="w-4 h-4" aria-hidden="true" />
                        Email
                      </Label>
                      <Input
                        id="forgot-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        spellCheck={false}
                        enterKeyHint="send"
                        placeholder="nama@email.com"
                        value={forgotEmail}
                        onChange={(e) => {
                          setForgotEmail(e.target.value);
                          setForgotError("");
                        }}
                        className="w-full"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full pv-btn-primary h-11"
                    >
                      {forgotLoading ? "Mengirim..." : "Kirim Tautan Reset"}
                    </Button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login" className="flex items-center gap-2">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  Masuk
                </TabsTrigger>
                <TabsTrigger value="register" className="flex items-center gap-2">
                  <User className="w-4 h-4" aria-hidden="true" />
                  Daftar
                </TabsTrigger>
              </TabsList>

              {/* Login Tab */}
              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div aria-live="polite">
                    {loginError && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{loginError}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="flex items-center gap-2">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      Username atau email
                    </Label>
                    <Input
                      id="login-email"
                      name="username"
                      type="text"
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      placeholder="Username atau nama@email.com"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        setLoginError("");
                      }}
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="flex items-center gap-2">
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      Kata Sandi
                    </Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        name="password"
                        type={showLoginPassword ? "text" : "password"}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => {
                          setLoginPassword(e.target.value);
                          setLoginError("");
                        }}
                        className="w-full pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        aria-label={showLoginPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 pv-focus-ring"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="remember-me"
                        checked={rememberMe}
                        onCheckedChange={(checked: boolean | 'indeterminate') => setRememberMe(checked === true)}
                      />
                      <Label htmlFor="remember-me" className="text-sm font-normal cursor-pointer">
                        Ingat saya
                      </Label>
                    </div>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-sm pv-text-green font-medium hover:underline pv-focus-ring"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>

                  <Button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full pv-btn-primary h-11"
                  >
                    <Lock className="w-4 h-4 mr-2" aria-hidden="true" />
                    {loginLoading ? "Memproses..." : "Masuk"}
                  </Button>
                </form>

                <div className="relative my-6">
                  <Separator />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-white px-2 text-sm text-gray-600">atau masuk dengan</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <a
                    href={`${API_URL}/auth/google`}
                    className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium border border-gray-300 rounded-md bg-white text-gray-700 shadow-sm hover:bg-gray-50 transition-colors pv-focus-ring"
                  >
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Masuk dengan Google
                  </a>
                </div>
              </TabsContent>

              {/* Registration Tab */}
              <TabsContent value="register" className="space-y-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div aria-live="polite" className="space-y-2">
                    {registerError && (
                      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
                        <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{registerError}</span>
                      </div>
                    )}
                    {registerSuccess && (
                      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md text-green-800 text-sm">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Registrasi berhasil! Mengalihkan ke halaman masuk...</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-name" className="flex items-center gap-2">
                      <User className="w-4 h-4" aria-hidden="true" />
                      Nama Lengkap
                    </Label>
                    <Input
                      id="register-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      placeholder="Masukkan nama lengkap"
                      value={registerName}
                      onChange={(e) => {
                        setRegisterName(e.target.value);
                        setRegisterError("");
                      }}
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email" className="flex items-center gap-2">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      Email
                    </Label>
                    <Input
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      enterKeyHint="next"
                      placeholder="nama@email.com"
                      value={registerEmail}
                      onChange={(e) => {
                        setRegisterEmail(e.target.value);
                        setRegisterError("");
                      }}
                      className="w-full"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-phone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      Nomor Telepon
                      <span className="text-xs text-gray-600 font-normal">(Opsional)</span>
                    </Label>
                    <Input
                      id="register-phone"
                      name="tel"
                      type="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      placeholder="081234567890"
                      value={registerPhone}
                      onChange={(e) => setRegisterPhone(e.target.value)}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password" className="flex items-center gap-2">
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      Kata Sandi
                    </Label>
                    <p id="register-password-hint" className="text-xs text-gray-600">
                      Kata sandi harus minimal 8 karakter
                    </p>
                    <div className="relative">
                      <Input
                        id="register-password"
                        name="new-password"
                        type={showRegisterPassword ? "text" : "password"}
                        autoComplete="new-password"
                        aria-describedby="register-password-hint"
                        enterKeyHint="next"
                        placeholder="Minimal 8 karakter"
                        value={registerPassword}
                        onChange={(e) => {
                          setRegisterPassword(e.target.value);
                          setRegisterError("");
                        }}
                        className="w-full pr-10"
                        required
                        minLength={8}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        aria-label={showRegisterPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 pv-focus-ring"
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-confirm-password" className="flex items-center gap-2">
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      Konfirmasi Kata Sandi
                    </Label>
                    <div className="relative">
                      <Input
                        id="register-confirm-password"
                        name="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        enterKeyHint="done"
                        aria-invalid={confirmMismatch ? "true" : "false"}
                        aria-describedby={confirmMismatch ? "confirm-password-error" : undefined}
                        placeholder="Ulangi kata sandi"
                        value={registerConfirmPassword}
                        onChange={(e) => {
                          setRegisterConfirmPassword(e.target.value);
                          setRegisterError("");
                        }}
                        onBlur={() => setConfirmPasswordTouched(true)}
                        className="w-full pr-10"
                        required
                        minLength={8}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? "Sembunyikan konfirmasi kata sandi" : "Tampilkan konfirmasi kata sandi"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 pv-focus-ring"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {confirmMismatch && (
                      <p id="confirm-password-error" className="text-xs text-red-700">
                        Kata sandi tidak cocok. Pastikan kedua kolom kata sandi sama.
                      </p>
                    )}
                    {confirmMatch && (
                      <p className="text-xs pv-text-green">
                        Kata sandi cocok
                      </p>
                    )}
                  </div>

                  <div className="flex items-start space-x-2">
                    <Checkbox
                      id="accept-terms"
                      checked={acceptTerms}
                      onCheckedChange={(checked: boolean | 'indeterminate') => {
                        setAcceptTerms(checked === true);
                        setRegisterError("");
                      }}
                      className="mt-1"
                    />
                    <Label htmlFor="accept-terms" className="text-sm font-normal cursor-pointer leading-tight">
                      Saya menyetujui{" "}
                      <span className="font-medium pv-text-green">
                        Syarat dan Ketentuan
                      </span>{" "}
                      serta{" "}
                      <span className="font-medium pv-text-green">
                        Kebijakan Privasi
                      </span>{" "}
                      PlantVision
                    </Label>
                  </div>

                  <Button
                    type="submit"
                    className="w-full pv-btn-primary h-11"
                    disabled={registerLoading || registerSuccess}
                  >
                    <User className="w-4 h-4 mr-2" aria-hidden="true" />
                    {registerLoading || registerSuccess ? "Mendaftar..." : "Daftar Sekarang"}
                  </Button>
                </form>

                <div className="relative my-6">
                  <Separator />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-white px-2 text-sm text-gray-600">atau daftar dengan</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <a
                    href={`${API_URL}/auth/google`}
                    className="inline-flex items-center justify-center w-full px-4 py-2 text-sm font-medium border border-gray-300 rounded-md bg-white text-gray-700 shadow-sm hover:bg-gray-50 transition-colors pv-focus-ring"
                  >
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Daftar dengan Google
                  </a>
                </div>

                <div className="text-center text-sm text-gray-600 mt-4">
                  Sudah punya akun?{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("login")}
                    className="pv-text-green hover:underline font-medium pv-focus-ring"
                  >
                    Masuk di sini
                  </button>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <div id="main-content" tabIndex={-1}>
        {/* Hero Section */}
        <section id="beranda" className="relative overflow-hidden citrus-pattern scroll-mt-16">
          <div className="absolute inset-0 bg-gradient-to-br from-[#2ECC71]/10 via-transparent to-[#F39C12]/10" />
          <div aria-hidden="true" className="absolute top-10 right-20 w-40 h-40 orange-slice opacity-10 pv-pulse" style={{ animationDuration: '4s' }} />
          <div aria-hidden="true" className="absolute bottom-10 left-20 w-28 h-28 orange-slice opacity-10 pv-pulse" style={{ animationDuration: '3s', animationDelay: '1s' }} />
          <div className="container mx-auto px-4 py-20 relative">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                <div aria-hidden="true" className="w-2 h-2 rounded-full pv-badge-dot pv-pulse" />
                <span className="text-sm font-medium text-gray-700">IoT & Machine Learning Platform</span>
              </div>
              <h1 className="text-5xl md:text-6xl tracking-tight text-gray-900">
                Deteksi Penyakit Daun Jeruk Secara{" "}
                <span className="pv-hero-gradient-text">
                  Cepat & Akurat
                </span>
              </h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Website berbasis IoT & Machine Learning untuk membantu petani mendeteksi
                penyakit daun jeruk secara real-time dengan akurasi tinggi.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button
                  size="lg"
                  className="pv-btn-primary px-8"
                  onClick={() => {
                    setActiveTab("login");
                    setShowLoginDialog(true);
                  }}
                >
                  Masuk
                </Button>
                <Button
                  size="lg"
                  className="pv-btn-outline-green px-8"
                  onClick={() => {
                    setActiveTab("register");
                    setShowLoginDialog(true);
                  }}
                >
                  Daftar Sekarang
                </Button>
                <Button size="lg" variant="outline" className="border-gray-300 bg-white hover:bg-gray-50" asChild>
                  <a href="#tentang">Pelajari Lebih Lanjut</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="tentang" className="py-20 bg-white scroll-mt-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">Tentang PlantVision</h2>
              <p className="text-xl text-gray-600">
                PlantVision adalah solusi inovatif yang menggabungkan teknologi IoT dan Machine Learning
                untuk membantu petani jeruk mendeteksi penyakit tanaman secara dini dan akurat.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-gradient-to-br from-green-50 to-orange-50 border border-gray-200 p-6 text-center shadow-sm"
                >
                  <div className={`text-3xl font-bold mb-1 ${item.accentClass}`}>
                    {item.value}
                  </div>
                  <p className="text-sm text-gray-700 font-medium">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="fitur"
          className="py-20 bg-gray-50 relative overflow-hidden scroll-mt-16"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 600px" }}
        >
          <div aria-hidden="true" className="absolute top-1/4 right-10 w-20 h-20 orange-slice opacity-5" />
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">Fitur Unggulan</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Teknologi terdepan untuk deteksi penyakit tanaman
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {features.map((feature, index) => (
                <Card
                  key={index}
                  className="group hover:shadow-lg pv-card-lift border-gray-200 bg-white"
                >
                  <CardContent className="p-6">
                    <div
                      aria-hidden="true"
                      className={`w-14 h-14 ${feature.badgeClass} rounded-xl flex items-center justify-center mb-4 shadow-md pv-icon-scale`}
                    >
                      {feature.icon}
                    </div>
                    <h3 className="text-lg text-gray-900 mb-2 font-semibold">{feature.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section
          id="tim"
          className="py-20 bg-gradient-to-b from-green-50 to-white relative overflow-hidden citrus-pattern scroll-mt-16"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 500px" }}
        >
          <div aria-hidden="true" className="absolute bottom-10 right-10 w-28 h-28 orange-slice opacity-10" />
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">Tim Pengembang</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                TRK60 G1 - Tim BEBAS Ahli IoT & Computer Vision yang berdedikasi untuk memajukan teknologi pertanian Indonesia
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {teamMembers.map((member) => (
                <LandingTeamMemberCard key={member.name} member={member} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section
          className="py-20 pv-cta-gradient text-white"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 320px" }}
        >
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl mb-4 text-white">Siap Memulai?</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto text-white">
              Bergabunglah dengan PlantVision dan tingkatkan produktivitas pertanian Anda dengan teknologi terkini
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="pv-btn-cta-white px-8"
                onClick={() => {
                  setActiveTab("login");
                  setShowLoginDialog(true);
                }}
              >
                Masuk
              </Button>
              <Button
                size="lg"
                className="pv-btn-cta-ghost px-8"
                onClick={() => {
                  setActiveTab("register");
                  setShowLoginDialog(true);
                }}
              >
                Daftar Sekarang
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="mb-4">
                <span className="pv-footer-logo-wrap">
                  <img
                    src="/images/plantvision-logo.png"
                    alt="PlantVision Logo"
                    width={100}
                    height={40}
                    loading="lazy"
                    className="h-10 w-auto"
                  />
                </span>
              </div>
              <p className="text-gray-400">
                Platform IoT & Machine Learning untuk deteksi penyakit daun jeruk
              </p>
            </div>
            <div>
              <h2 className="text-white font-semibold mb-4">Tautan Cepat</h2>
              <ul className="space-y-2">
                <li><a href="#beranda" className="pv-footer-link">Beranda</a></li>
                <li><a href="#tentang" className="pv-footer-link">Tentang Proyek</a></li>
                <li><a href="#fitur" className="pv-footer-link">Fitur</a></li>
                <li><a href="#tim" className="pv-footer-link">Tim Pengembang</a></li>
              </ul>
            </div>
            <div>
              <h2 className="text-white font-semibold mb-4">Kontak</h2>
              <ul className="space-y-2">
                <li>
                  Email:{" "}
                  <a
                    href="mailto:daf.maula123@gmail.com"
                    className="pv-footer-link hover:underline"
                  >
                    daf.maula123@gmail.com
                  </a>
                </li>
                <li>TRK60 G1 - Tim BEBAS</li>
                <li>SV IPB University</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            © 2025 PlantVision | TRK60 G1 - Tim BEBAS | SV IPB University | all rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
