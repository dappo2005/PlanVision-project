import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Progress } from "./ui/progress";
import {
  Camera,
  Network,
  Radio,
  BarChart3,
  FileText,
  Cloud,
  Microscope,
  Cpu,
  Zap,
  Upload,
  TrendingUp,
  CheckCircle2,
  Users,
  Target,
  Clock,
  History,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useState, useEffect } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";

const API_URL = (import.meta as any).env?.VITE_API_URL || "";

interface KpiItem {
  name: string;
  value: number;
  target: number;
  unit: string;
  color: string;
}
interface TrendItem {
  month: string;
  deteksi: number;
  akurasi: number;
}
interface DistItem {
  name: string;
  value: number;
  color: string;
}

interface DashboardProps {
  onLogout: () => void;
  onNavigateToDetector: () => void;
  onNavigateToMonitoring: () => void;
  onNavigateToChatAI: () => void;
  onNavigateToNews: () => void;
  onNavigateToFeedback: () => void;
  onNavigateToContact: () => void;
}

interface TeamMember {
  name: string;
  role: string;
  expertise: string;
  avatar: string;
  color: string;
  photo?: string;
}

function TeamMemberCard({ member }: { member: TeamMember }) {
  const [imageError, setImageError] = useState(false);

  return (
    <Card className="group hover:shadow-xl pv-card-lift bg-white">
      <CardContent className="p-6 text-center">
        <div className="relative w-24 h-24 mx-auto mb-4 pv-icon-scale">
          <div
            className={`w-24 h-24 ${member.color} rounded-full flex items-center justify-center text-white text-2xl overflow-hidden border-4 border-white shadow-lg`}
          >
            {member.photo && !imageError ? (
              <img
                src={member.photo}
                alt={member.name}
                width={96}
                height={96}
                loading="lazy"
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <span>{member.avatar}</span>
            )}
          </div>
        </div>
        <h3 className="text-gray-900 mb-1 font-semibold">
          {member.name}
        </h3>
        <p className="pv-text-green mb-1 font-medium">
          {member.role}
        </p>
        <p className="text-gray-600 text-sm">
          {member.expertise}
        </p>
      </CardContent>
    </Card>
  );
}

export default function Dashboard({
  onNavigateToDetector,
  onNavigateToMonitoring,
  onNavigateToChatAI,
  onNavigateToNews,
  onNavigateToFeedback,
  onNavigateToContact,
}: DashboardProps) {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string>('user');
  const [userData, setUserData] = useState<{ nama: string; email: string; role: string } | null>(null);

  // Load user data and role - with auto-sync from backend
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const stored = localStorage.getItem('user');
        if (stored) {
          const user = JSON.parse(stored);

          setUserData({
            nama: user.nama || 'User',
            email: user.email || '',
            role: user.role || 'user',
          });
          setUserRole(user.role || 'user');

          if (user.email) {
            try {
              const response = await fetch(`${API_URL}/api/user/role?email=${encodeURIComponent(user.email)}`, {
                headers: {
                  'Content-Type': 'application/json',
                  'ngrok-skip-browser-warning': 'true',
                },
              });
              if (response.ok) {
                const data = await response.json();
                if (data.role) {
                  const updatedUser = { ...user, role: data.role };
                  localStorage.setItem('user', JSON.stringify(updatedUser));
                  user.role = data.role;
                  setUserData({
                    nama: user.nama || 'User',
                    email: user.email || '',
                    role: user.role || 'user',
                  });
                  setUserRole(user.role || 'user');
                }
              }
            } catch {
              /* Gunakan profil lokal sampai validasi berikutnya. */
            }
          }
        }
      } catch (_) {
        setUserRole('user');
      }
    };

    loadUserData();
  }, []);

  const isSuperadmin = userRole === 'superadmin';

  // ── KPI State (data real dari backend) ──────────────────────────────────
  const [kpiData, setKpiData] = useState<KpiItem[]>([
    { name: "Akurasi", value: 0, target: 85, unit: "%", color: "#2ECC71" },
    { name: "Waktu Respon", value: 0, target: 3, unit: "s", color: "#F39C12" },
    { name: "Jenis Penyakit", value: 0, target: 3, unit: " jenis", color: "#3498DB" },
    { name: "Total Deteksi", value: 0, target: 100, unit: " deteksi", color: "#9B59B6" },
  ]);
  const [detectionData, setDetectionData] = useState<TrendItem[]>([]);
  const [diseaseDistribution, setDiseaseDistribution] = useState<DistItem[]>([]);
  const [isLoadingKpi, setIsLoadingKpi] = useState(true);
  const [kpiError, setKpiError] = useState<string | null>(null);

  useEffect(() => {
    const fetchKpi = async () => {
      setIsLoadingKpi(true);
      setKpiError(null);
      try {
        const res = await fetch(`${API_URL}/api/dashboard/kpi`, {
          headers: { 'ngrok-skip-browser-warning': 'true' },
        });
        if (!res.ok) throw new Error(`Server error ${res.status}`);
        const data = await res.json();
        if (data.kpi) setKpiData(data.kpi);
        if (data.trend && data.trend.length > 0) setDetectionData(data.trend);
        if (data.distribution && data.distribution.length > 0) setDiseaseDistribution(data.distribution);
      } catch (err: any) {
        console.error('[Dashboard] Failed to fetch KPI:', err);
        setKpiError('Gagal memuat data KPI. Menampilkan data fallback.');
      } finally {
        setIsLoadingKpi(false);
      }
    };
    fetchKpi();
  }, []);

  const timelineData = [
    {
      phase: "Komunikasi",
      start: "1 Nov",
      end: "3 Nov",
      progress: 100,
      color: "pv-progress-green",
    },
    {
      phase: "Perencanaan",
      start: "4 Nov",
      end: "8 Nov",
      progress: 100,
      color: "pv-progress-blue",
    },
    {
      phase: "Desain Sistem",
      start: "9 Nov",
      end: "15 Nov",
      progress: 100,
      color: "pv-progress-purple",
    },
    {
      phase: "Prototype",
      start: "16 Nov",
      end: "25 Nov",
      progress: 85,
      color: "pv-progress-amber",
    },
    {
      phase: "Uji Pengguna",
      start: "26 Nov",
      end: "30 Nov",
      progress: 60,
      color: "pv-progress-orange",
    },
    {
      phase: "Perbaikan",
      start: "1 Des",
      end: "8 Des",
      progress: 40,
      color: "pv-progress-red",
    },
    {
      phase: "Finalisasi",
      start: "9 Des",
      end: "15 Des",
      progress: 20,
      color: "pv-progress-gray",
    },
  ];

  const teamMembers: TeamMember[] = [
    {
      name: "Daffa Maulana KAL",
      role: "Project Manager",
      expertise: "Backend Developer",
      avatar: "DM",
      color: "bg-gradient-to-br from-[#2ECC71] to-[#27AE60]",
      photo: "/images/team/daffa.jpeg",
    },
    {
      name: "Aisyah Putri Harmelia",
      role: "Frontend Developer",
      expertise: "Data Analyst",
      avatar: "AP",
      color: "bg-gradient-to-br from-[#F39C12] to-[#E67E22]",
      photo: "/images/team/ais.jpeg",
    },
    {
      name: "Refael Tresia Sibarani",
      role: "System Analyst",
      expertise: "Requirement Engineer",
      avatar: "RT",
      color: "bg-gradient-to-br from-[#2ECC71] to-[#F39C12]",
      photo: "/images/team/refa.jpeg",
    },
    {
      name: "Imam Yanif",
      role: "Database Analyst",
      expertise: "Deployment Specialist",
      avatar: "IY",
      color: "bg-gradient-to-br from-[#E67E22] to-[#D35400]",
      photo: "/images/team/imam.jpeg",
    },
  ];

  const methodology = [
    {
      step: 1,
      title: "Komunikasi",
      icon: <Users className="w-6 h-6" aria-hidden="true" />,
      desc: "Diskusi kebutuhan dengan stakeholder",
    },
    {
      step: 2,
      title: "Perencanaan",
      icon: <Target className="w-6 h-6" aria-hidden="true" />,
      desc: "Merancang roadmap dan KPI proyek",
    },
    {
      step: 3,
      title: "Desain",
      icon: <Cpu className="w-6 h-6" aria-hidden="true" />,
      desc: "Membuat arsitektur sistem dan UI/UX",
    },
    {
      step: 4,
      title: "Prototype",
      icon: <Zap className="w-6 h-6" aria-hidden="true" />,
      desc: "Implementasi fitur dan pengujian awal",
    },
    {
      step: 5,
      title: "Uji Pengguna",
      icon: <CheckCircle2 className="w-6 h-6" aria-hidden="true" />,
      desc: "Pengujian dengan pengguna nyata",
    },
    {
      step: 6,
      title: "Perbaikan",
      icon: <TrendingUp className="w-6 h-6" aria-hidden="true" />,
      desc: "Iterasi berdasarkan feedback",
    },
    {
      step: 7,
      title: "Finalisasi",
      icon: <Cloud className="w-6 h-6" aria-hidden="true" />,
      desc: "Deployment dan dokumentasi",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only pv-skip-link"
      >
        Langsung ke konten utama
      </a>

      {/* Decorative Orange Elements */}
      <div
        aria-hidden="true"
        className="fixed top-32 right-16 w-24 h-24 orange-slice opacity-5 pointer-events-none pv-pulse"
        style={{ animationDuration: "5s" }}
      />
      <div
        aria-hidden="true"
        className="fixed bottom-40 left-16 w-32 h-32 orange-slice opacity-5 pointer-events-none pv-pulse"
        style={{
          animationDuration: "4s",
          animationDelay: "1s",
        }}
      />
      <div
        aria-hidden="true"
        className="fixed top-1/3 left-1/4 w-16 h-16 orange-slice opacity-5 pointer-events-none pv-pulse"
        style={{
          animationDuration: "6s",
          animationDelay: "2s",
        }}
      />

      <div id="main-content" tabIndex={-1}>
        {/* Hero Section - Fullscreen */}
        <section
          id="beranda"
          className="relative pv-dashboard-hero text-white min-h-screen flex items-center justify-center overflow-hidden"
        >
          <div aria-hidden="true" className="absolute inset-0 opacity-10">
            <img
              src="https://images.unsplash.com/photo-1667880271916-069ccc2cbe01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
              alt=""
              width={1080}
              height={720}
              className="absolute inset-0 w-full h-full object-cover"
              {...({ fetchpriority: "high" } as any)}
            />
          </div>
          <div aria-hidden="true" className="absolute top-10 right-10 w-40 h-40 rounded-full border-4 border-white/20 opacity-30" />
          <div aria-hidden="true" className="absolute bottom-10 left-10 w-56 h-56 rounded-full border-4 border-white/20 opacity-20" />
          <div aria-hidden="true" className="absolute top-1/2 left-1/3 w-32 h-32 orange-slice opacity-20" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              {/* User Info & Role Badge */}
              {userData && (
                <div className="flex items-center justify-center gap-4 mb-4">
                  <div className="pv-glass-pill rounded-full px-6 py-3 flex items-center gap-3">
                    <div className="text-left">
                      <p className="text-sm opacity-90">Selamat datang,</p>
                      <p className="text-lg font-semibold">{userData.nama}</p>
                    </div>
                    <div aria-hidden="true" className="h-8 w-px bg-white/30" />
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 border border-white/30">
                      {isSuperadmin ? (
                        <>
                          <div aria-hidden="true" className="w-2.5 h-2.5 bg-purple-300 rounded-full" />
                          <span className="text-sm font-medium">Administrator</span>
                        </>
                      ) : (
                        <>
                          <div aria-hidden="true" className="w-2.5 h-2.5 bg-green-300 rounded-full" />
                          <span className="text-sm font-medium">Petani</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <h1 className="text-5xl md:text-6xl text-white">
                Deteksi Penyakit Daun Jeruk Secara Cepat dan
                Akurat dengan PlantVision
              </h1>
              <p className="text-xl opacity-90 text-white">
                Website berbasis IoT & Machine Learning untuk
                membantu petani mendeteksi penyakit daun jeruk
                secara real-time.
              </p>
              <div className="flex flex-col items-center gap-4 pt-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-center w-full">
                  <Button
                    size="lg"
                    onClick={onNavigateToDetector}
                    className="pv-btn-cta-white w-full sm:w-auto min-w-[180px]"
                  >
                    <Camera className="w-5 h-5 mr-2" aria-hidden="true" />
                    Mulai Sekarang
                  </Button>
                </div>

                <Button
                  size="lg"
                  variant="outline"
                  className="pv-btn-cta-ghost w-full sm:w-auto"
                  asChild
                >
                  <a href="#tentang" className="flex items-center justify-center gap-2">
                    Pelajari Lebih Lanjut
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="tentang" className="py-20 bg-white scroll-mt-16">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-4xl text-gray-900 mb-4">
                  Tentang Proyek
                </h2>
                <p className="text-gray-600 max-w-3xl mx-auto">
                  PlantVision adalah solusi inovatif yang
                  menggabungkan teknologi IoT dan Machine Learning
                  untuk membantu petani jeruk mendeteksi penyakit
                  tanaman secara dini dan akurat.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="text-center">
                  <CardContent className="p-6">
                    <div aria-hidden="true" className="w-16 h-16 pv-icon-green rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                      <Target className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-gray-900 mb-2 font-semibold">Tujuan</h3>
                    <p className="text-gray-600">
                      Meningkatkan produktivitas petani dengan
                      deteksi penyakit yang cepat dan akurat
                    </p>
                  </CardContent>
                </Card>
                <Card className="text-center">
                  <CardContent className="p-6">
                    <div aria-hidden="true" className="w-16 h-16 pv-icon-amber rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                      <Microscope className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-gray-900 mb-2 font-semibold">
                      Latar Belakang
                    </h3>
                    <p className="text-gray-600">
                      Penyakit tanaman jeruk sering terlambat
                      terdeteksi, menyebabkan kerugian besar bagi
                      petani
                    </p>
                  </CardContent>
                </Card>
                <Card className="text-center">
                  <CardContent className="p-6">
                    <div aria-hidden="true" className="w-16 h-16 pv-icon-blue rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                      <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-gray-900 mb-2 font-semibold">
                      Manfaat
                    </h3>
                    <p className="text-gray-600">
                      Deteksi dini, penanganan cepat, dan
                      peningkatan hasil panen hingga 30%
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 bg-gradient-to-br from-green-50 to-orange-50 p-8 rounded-xl">
                <div className="text-center">
                  <div className="text-3xl pv-text-green font-semibold mb-2">
                    Project Manager
                  </div>
                  <p className="text-gray-700">
                    Daffa Maulana KAL
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl pv-text-amber font-semibold mb-2">
                    Project Mentor
                  </div>
                  <p className="text-gray-700">
                    Bintang Aprilio S.Tr. Kom.
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-3xl pv-text-blue font-semibold mb-2">
                    Owner
                  </div>
                  <p className="text-gray-700">Tim BEBAS G1 - TEK IPB</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access Section */}
        <section className="py-16 bg-white border-y border-gray-200">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10">
              <h2 className="text-3xl text-gray-900 mb-3">
                Akses Cepat
              </h2>
              <p className="text-gray-600">
                Jelajahi fitur-fitur PlantVision
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <Button
                onClick={onNavigateToDetector}
                variant="outline"
                className="h-24 flex flex-col gap-2 pv-quick-tile pv-quick-green hover:shadow-xl relative overflow-hidden group"
              >
                <Camera className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Deteksi Penyakit</span>
              </Button>
              <Button
                onClick={() => navigate('/detection-history')}
                variant="outline"
                className="h-24 flex flex-col gap-2 pv-quick-tile pv-quick-indigo hover:shadow-xl relative overflow-hidden group"
              >
                <History className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Riwayat Deteksi</span>
              </Button>
              <Button
                onClick={onNavigateToMonitoring}
                variant="outline"
                className="h-24 flex flex-col gap-2 pv-quick-tile pv-quick-cyan hover:shadow-xl relative overflow-hidden group"
              >
                <Radio className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Monitoring</span>
              </Button>
              <Button
                onClick={onNavigateToChatAI}
                variant="outline"
                className="h-24 flex flex-col gap-2 pv-quick-tile pv-quick-blue hover:shadow-xl relative overflow-hidden group"
              >
                <Cpu className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Chat AI</span>
              </Button>
              <Button
                onClick={onNavigateToNews}
                variant="outline"
                className="h-24 flex flex-col gap-2 pv-quick-tile pv-quick-purple hover:shadow-xl relative overflow-hidden group"
              >
                <FileText className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Berita</span>
              </Button>
              <Button
                onClick={onNavigateToFeedback}
                variant="outline"
                className="h-24 md:col-start-2 md:col-span-1 flex flex-col gap-2 pv-quick-tile pv-quick-amber hover:shadow-xl relative overflow-hidden group"
              >
                <Upload className="w-6 h-6 relative z-10 pv-icon-bounce" aria-hidden="true" />
                <span className="relative z-10 font-semibold">Saran & Kritik</span>
              </Button>
            </div>

            {/* Admin Section - Hanya untuk Superadmin */}
            {isSuperadmin && (
              <div className="mt-12">
                <div className="text-center mb-6">
                  <h3 className="text-2xl text-gray-900 mb-2">Panel Admin</h3>
                  <p className="text-gray-600">Fitur khusus untuk administrator</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                  <Button
                    onClick={() => navigate('/admin')}
                    variant="outline"
                    className="h-24 flex flex-col gap-2 hover:bg-purple-50 hover:border-purple-500 hover:text-purple-600 border-2"
                  >
                    <BarChart3 className="w-6 h-6" aria-hidden="true" />
                    <span>Admin Panel</span>
                    <span className="text-xs text-gray-600">Kelola seluruh sistem</span>
                  </Button>
                  <Button
                    onClick={onNavigateToNews}
                    variant="outline"
                    className="h-24 flex flex-col gap-2 hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 border-2"
                  >
                    <FileText className="w-6 h-6" aria-hidden="true" />
                    <span>Kelola Berita</span>
                    <span className="text-xs text-gray-600">Buat & edit berita</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section id="fitur" className="py-20 bg-gray-50 scroll-mt-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">
                Fitur Utama
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Teknologi canggih untuk monitoring dan deteksi
                penyakit tanaman jeruk
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-green rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <Camera className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Deteksi Otomatis Citra Daun
                  </h3>
                  <p className="text-gray-600">
                    Menggunakan algoritma Machine Learning untuk
                    mendeteksi penyakit dari gambar daun dengan
                    akurasi tinggi
                  </p>
                  <Button
                    onClick={onNavigateToDetector}
                    className="w-full mt-4 pv-btn-primary"
                  >
                    Mulai Deteksi
                  </Button>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-amber rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <Network className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Integrasi IoT
                  </h3>
                  <p className="text-gray-600">
                    Sensor warna TCS3200 dan kamera ESP32-CAM
                    terintegrasi untuk monitoring real-time
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-blue rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <BarChart3 className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Dashboard Monitoring
                  </h3>
                  <p className="text-gray-600">
                    Visualisasi data sensor dan hasil deteksi
                    penyakit dalam satu dashboard interaktif
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-purple rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Berita & Artikel
                  </h3>
                  <p className="text-gray-600">
                    Update terbaru seputar pertanian jeruk,
                    teknologi, dan penelitian terkini
                  </p>
                  <Button
                    onClick={onNavigateToNews}
                    className="w-full mt-4 pv-btn-purple"
                  >
                    Lihat Berita
                  </Button>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-red rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Ekspor Laporan
                  </h3>
                  <p className="text-gray-600">
                    Download hasil deteksi dan analisis dalam
                    format Excel atau PDF untuk dokumentasi
                  </p>
                </CardContent>
              </Card>

              <Card className="group hover:shadow-xl pv-card-lift bg-white">
                <CardContent className="p-6">
                  <div aria-hidden="true" className="w-14 h-14 pv-icon-teal rounded-lg flex items-center justify-center mb-4 shadow-md pv-icon-scale">
                    <Zap className="w-8 h-8" />
                  </div>
                  <h3 className="text-gray-900 mb-2 font-semibold">
                    Real-time Analysis
                  </h3>
                  <p className="text-gray-600">
                    Analisis cepat dengan waktu respon kurang dari
                    3 detik untuk hasil instan
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* KPI Section */}
        <section id="kpi" className="py-20 bg-white scroll-mt-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">
                KPI dan Target Proyek
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Metrik performa untuk memastikan kualitas dan
                efektivitas sistem
              </p>
            </div>

            <div aria-live="polite">
              {kpiError && (
                <div className="mb-6 max-w-6xl mx-auto px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700 flex items-center gap-2">
                  <span aria-hidden="true" className="text-amber-500">⚠</span> {kpiError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl mx-auto">
              {kpiData.map((kpi, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-gray-700 font-medium">{kpi.name}</h3>
                      {isLoadingKpi ? (
                        <div aria-hidden="true" className="w-5 h-5 rounded-full bg-gray-200 pv-pulse" />
                      ) : (
                        <CheckCircle2 className="w-6 h-6 pv-text-green" aria-hidden="true" />
                      )}
                    </div>
                    {isLoadingKpi ? (
                      <div aria-label={`Memuat data ${kpi.name}`}>
                        <div className="h-8 w-20 bg-gray-200 rounded pv-pulse mb-2" />
                        <div className="h-4 w-24 bg-gray-100 rounded pv-pulse mb-3" />
                        <div className="h-2 w-full bg-gray-100 rounded pv-pulse" />
                      </div>
                    ) : (
                      <>
                        <div className="text-3xl text-gray-900 mb-2 font-semibold">
                          {kpi.value}{kpi.unit}
                        </div>
                        <div className="text-gray-600 mb-3 text-sm">
                          Target: {kpi.target}{kpi.unit}
                        </div>
                        <Progress
                          aria-label={`Capaian ${kpi.name}`}
                          value={
                            kpi.unit === "s"
                              ? Math.min((kpi.target / Math.max(kpi.value, 0.01)) * 100, 100)
                              : Math.min((kpi.value / Math.max(kpi.target, 1)) * 100, 100)
                          }
                          className="h-2"
                          style={{ backgroundColor: "#E5E7EB" }}
                        />
                      </>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>Trend Deteksi & Akurasi</CardTitle>
                </CardHeader>
                <CardContent>
                  <figure>
                    <div aria-hidden="true">
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={detectionData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis yAxisId="left" />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                          />
                          <Tooltip />
                          <Legend />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="deteksi"
                            stroke="#15803D"
                            strokeWidth={2}
                            name="Jumlah Deteksi"
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="akurasi"
                            stroke="#D97706"
                            strokeWidth={2}
                            name="Akurasi (%)"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <figcaption className="sr-only">
                      Grafik garis trend jumlah deteksi dan persentase akurasi per bulan.
                    </figcaption>
                    {detectionData.length > 0 && (
                      <table className="sr-only">
                        <caption>Data Trend Deteksi dan Akurasi</caption>
                        <thead>
                          <tr>
                            <th scope="col">Bulan</th>
                            <th scope="col">Jumlah Deteksi</th>
                            <th scope="col">Akurasi (%)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {detectionData.map((row) => (
                            <tr key={row.month}>
                              <td>{row.month}</td>
                              <td>{row.deteksi}</td>
                              <td>{row.akurasi}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </figure>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribusi Jenis Penyakit</CardTitle>
                </CardHeader>
                <CardContent>
                  <figure>
                    <div aria-hidden="true">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={diseaseDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) =>
                              `${name} ${(percent * 100).toFixed(0)}%`
                            }
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {diseaseDistribution.map(
                              (entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={entry.color}
                                />
                              ),
                            )}
                          </Pie>
                          <Tooltip formatter={(value: number) => [`${value}%`, 'Persentase']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <figcaption className="sr-only">
                      Grafik lingkaran distribusi persentase jenis penyakit daun jeruk yang terdeteksi.
                    </figcaption>
                    {diseaseDistribution.length > 0 && (
                      <table className="sr-only">
                        <caption>Data Distribusi Jenis Penyakit</caption>
                        <thead>
                          <tr>
                            <th scope="col">Jenis Penyakit</th>
                            <th scope="col">Persentase</th>
                          </tr>
                        </thead>
                        <tbody>
                          {diseaseDistribution.map((item) => (
                            <tr key={item.name}>
                              <td>{item.name}</td>
                              <td>{item.value}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </figure>
                  {diseaseDistribution.length === 0 && !isLoadingKpi && (
                    <p className="text-center text-gray-500 text-sm mt-2">Belum ada data deteksi penyakit.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section
          id="tim"
          className="py-20 bg-gradient-to-b from-green-50 to-orange-50 scroll-mt-16"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 500px" }}
        >
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">
                Tim Pengembang
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Tim BEBAS G1 - Ahli IoT & Computer Vision yang
                berdedikasi
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {teamMembers.map((member) => (
                <TeamMemberCard key={member.name} member={member} />
              ))}
            </div>
          </div>
        </section>

        {/* Methodology Section */}
        <section
          id="dokumentasi"
          className="py-20 bg-white scroll-mt-16"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 680px" }}
        >
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">
                Metodologi Prototype
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Pendekatan sistematis dalam pengembangan
                PlantVision
              </p>
            </div>
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {methodology.slice(0, 4).map((step) => (
                  <Card
                    key={step.step}
                    className="relative overflow-hidden"
                  >
                    <CardContent className="p-6">
                      <div aria-hidden="true" className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[#2ECC71]/10 to-[#F39C12]/10 rounded-bl-full" />
                      <div className="text-4xl pv-text-green font-semibold mb-3">
                        {step.step}
                      </div>
                      <div aria-hidden="true" className="w-12 h-12 pv-icon-brand rounded-lg flex items-center justify-center mb-3 shadow-sm">
                        {step.icon}
                      </div>
                      <h3 className="text-gray-900 mb-2 font-semibold">
                        {step.title}
                      </h3>
                      <p className="text-gray-600">{step.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {methodology.slice(4, 7).map((step) => (
                  <Card
                    key={step.step}
                    className="relative overflow-hidden"
                  >
                    <CardContent className="p-6">
                      <div aria-hidden="true" className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[#F39C12]/10 to-[#2ECC71]/10 rounded-bl-full" />
                      <div className="text-4xl pv-text-amber font-semibold mb-3">
                        {step.step}
                      </div>
                      <div aria-hidden="true" className="w-12 h-12 pv-icon-amber rounded-lg flex items-center justify-center mb-3 shadow-sm">
                        {step.icon}
                      </div>
                      <h3 className="text-gray-900 mb-2 font-semibold">
                        {step.title}
                      </h3>
                      <p className="text-gray-600">{step.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Timeline/Gantt Chart Section */}
        <section
          className="py-20 bg-gray-50"
          style={{ contentVisibility: "auto", containIntrinsicSize: "auto 640px" }}
        >
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl text-gray-900 mb-4">
                Timeline & Gantt Chart Proyek
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Jadwal pengembangan November - Desember 2025
              </p>
            </div>
            <Card className="max-w-6xl mx-auto">
              <CardContent className="p-8">
                <div className="space-y-6">
                  {timelineData.map((phase) => (
                    <div key={phase.phase} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-gray-500" aria-hidden="true" />
                          <h3 className="text-gray-900 font-medium">
                            {phase.phase}
                          </h3>
                        </div>
                        <div className="text-gray-600">
                          {phase.start} - {phase.end}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div
                            role="progressbar"
                            aria-valuenow={phase.progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Progres ${phase.phase}: ${phase.progress}%`}
                            className="w-full bg-gray-200 rounded-full h-4 overflow-hidden"
                          >
                            <div
                              className={`h-full ${phase.color} transition-all duration-500 flex items-center justify-end pr-2`}
                              style={{
                                width: `${phase.progress}%`,
                              }}
                            >
                              <span className="text-white text-xs font-medium">
                                {phase.progress}%
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer
        id="kontak"
        className="bg-gray-900 text-gray-300 py-12"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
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
                Platform IoT & Machine Learning untuk deteksi
                penyakit daun jeruk
              </p>
            </div>
            <div>
              <h2 className="text-white font-semibold mb-4">Fitur</h2>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={onNavigateToDetector}
                    className="pv-footer-link text-left"
                  >
                    Deteksi Penyakit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onNavigateToChatAI}
                    className="pv-footer-link text-left"
                  >
                    Chat AI
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onNavigateToNews}
                    className="pv-footer-link text-left"
                  >
                    Berita Pertanian
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onNavigateToFeedback}
                    className="pv-footer-link text-left"
                  >
                    Saran & Kritik
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-white font-semibold mb-4">Dokumentasi</h2>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#kpi"
                    className="pv-footer-link"
                  >
                    KPI Proyek
                  </a>
                </li>
                <li>
                  <a
                    href="#dokumentasi"
                    className="pv-footer-link"
                  >
                    Metodologi
                  </a>
                </li>
                <li>
                  <a
                    href="#tentang"
                    className="pv-footer-link"
                  >
                    Tentang Proyek
                  </a>
                </li>
                <li>
                  <a
                    href="#tim"
                    className="pv-footer-link"
                  >
                    Tim Developer
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="text-white font-semibold mb-4">Hubungi Kami</h2>
              <ul className="space-y-2 mb-4">
                <li>
                  Email:{" "}
                  <a
                    href="mailto:info@plantvision.id"
                    className="pv-footer-link hover:underline"
                  >
                    info@plantvision.id
                  </a>
                </li>
                <li>Tim BEBAS G1 - IoT & Computer Vision</li>
                <li>TEKOMk</li>
                <li>IPB University</li>
              </ul>
              <Button
                onClick={onNavigateToContact}
                className="pv-btn-gradient"
              >
                Hubungi Kami
              </Button>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            © 2025 PlantVision | Tim Pengembang G1 – IoT &
            Computer Vision
          </div>
        </div>
      </footer>
    </div>
  );
}
