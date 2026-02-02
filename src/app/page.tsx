import Image from "next/image";
import "./landing.css";
import {
  ShieldCheck,
  Trash2,
  Zap,
  ArrowRight,
  Menu,
  ChevronRight
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-vh-100">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 px-8 py-4 flex items-center justify-between mx-4 mt-4" style={{ top: '1rem' }}>
        <div className="flex items-center gap-2">
          <div className="gradient-bg p-2 rounded-lg">
            <Zap className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold font-outfit">Bayar <span className="gradient-text">IPL</span></span>
        </div>

        <div className="hidden md:flex items-center gap-8 font-medium">
          <a href="#" className="hover:text-primary transition-colors">Beranda</a>
          <a href="#" className="hover:text-primary transition-colors">Riwayat</a>
          <a href="#" className="hover:text-primary transition-colors">Layanan</a>
          <a href="/dashboard" className="btn btn-primary">Masuk Akun</a>
        </div>

        <button className="md:hidden">
          <Menu className="w-6 h-6" />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="container pt-20 pb-12 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 animate-fadeIn">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full text-sm font-medium mb-6">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            Manajemen Kompleks Terpadu
          </div>
          <h1 className="text-5xl md:text-7xl font-bold font-outfit leading-tight mb-6">
            Tingkatkan <br />
            Kualitas <span className="gradient-text">Hunian</span> Anda
          </h1>
          <p className="text-muted text-lg mb-8 max-w-lg">
            Bayar iuran pemeliharaan lingkungan, pantau layanan kompleks, dan tetap terhubung dengan komunitas Anda - semua dalam satu dasbor premium.
          </p>
          <div className="flex flex-wrap gap-4">
            <button className="btn btn-primary gap-2 h-14 px-8 text-lg">
              Cek Tagihan <ArrowRight className="w-5 h-5" />
            </button>
            <button className="btn btn-glass h-14 px-8 text-lg">
              Pelajari Lebih Lanjut
            </button>
          </div>

          <div className="mt-12 flex items-center gap-6">
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-10 h-10 rounded-full border-2 border-background bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                  U{i}
                </div>
              ))}
            </div>
            <p className="text-sm text-muted">
              Bergabung dengan <span className="text-foreground font-bold">1,200+</span> warga bulan ini.
            </p>
          </div>
        </div>

        <div className="flex-1 relative animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-float">
            <Image
              src="/hero.png"
              alt="Dashboard Mockup"
              width={600}
              height={600}
              className="w-full h-auto"
              priority
            />
          </div>
          {/* Decorative elements */}
          <div className="absolute -top-10 -right-10 w-40 h-40 gradient-bg rounded-full blur-[80px] opacity-30"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-secondary rounded-full blur-[80px] opacity-20"></div>
        </div>
      </section>

      {/* Stats/Quick Pay Section */}
      <section className="container py-12">
        <div className="glass p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center justify-between overflow-hidden relative">
          <div className="z-10">
            <h2 className="text-2xl font-bold mb-2">Cek Iuran Rumah Anda</h2>
            <p className="text-muted mb-6">Masukkan nomor kavling Anda untuk melihat status tagihan saat ini.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Contoh: Blok B-12"
                className="bg-background/50 border border-border rounded-xl px-4 py-3 min-w-[240px] focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="btn btn-primary">Cek Sekarang</button>
            </div>
          </div>

          <div className="z-10 flex gap-6">
            <div className="card text-center min-w-[140px]">
              <div className="text-3xl font-bold gradient-text">98%</div>
              <div className="text-sm text-muted mt-1">Keandalan</div>
            </div>
            <div className="card text-center min-w-[140px]">
              <div className="text-3xl font-bold gradient-text">1 dtk</div>
              <div className="text-sm text-muted mt-1">Pemrosesan</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold font-outfit mb-4">Segala Kebutuhan Kompleks Anda</h2>
          <p className="text-muted max-w-2xl mx-auto">
            Kami mengelola segala urusan rutin sehingga Anda dapat menikmati waktu di rumah dengan tenang.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<ShieldCheck className="w-8 h-8 text-primary" />}
            title="Keamanan Profesional"
            description="Personel keamanan 24/7 dan sistem pemantauan pintar untuk keselamatan Anda."
          />
          <FeatureCard
            icon={<Trash2 className="w-8 h-8 text-secondary" />}
            title="Pengelolaan Sampah"
            description="Pengambilan sampah terjadwal dan sistem pembuangan yang ramah lingkungan."
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8 text-yellow-500" />}
            title="Perawatan Infrastruktur"
            description="Pemeliharaan jalan, taman, dan fasilitas bersama dijaga dengan standar tertinggi."
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-20 py-12">
        <div className="container flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="gradient-bg p-2 rounded-lg">
              <Zap className="text-white w-4 h-4" />
            </div>
            <span className="text-lg font-bold font-outfit">Bayar <span className="gradient-text">IPL</span></span>
          </div>

          <div className="flex gap-8 text-sm text-muted">
            <a href="#" className="hover:text-foreground">Syarat & Ketentuan</a>
            <a href="#" className="hover:text-foreground">Privasi</a>
            <a href="#" className="hover:text-foreground">Dukungan</a>
            <a href="#" className="hover:text-foreground">Kontak</a>
          </div>

          <p className="text-sm text-muted">
            &copy; 2026 Bayar IPL. Hak cipta dilindungi undang-undang.
          </p>
        </div>
      </footer>

    </main>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="card p-8 flex flex-col items-start gap-4 h-full">
      <div className="p-3 bg-background/50 rounded-2xl border border-border">
        {icon}
      </div>
      <h3 className="text-xl font-bold font-outfit mt-2">{title}</h3>
      <p className="text-muted text-sm leading-relaxed">
        {description}
      </p>
      <button className="flex items-center gap-2 text-sm font-bold text-primary hover:gap-3 transition-all mt-auto group">
        Detail <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </button>
    </div>
  );
}
