import React, { useState } from 'react';
import { 
  Pill, 
  Phone, 
  MapPin, 
  Clock, 
  User, 
  Lock, 
  Loader2, 
  ShieldAlert, 
  ChevronRight,
  BookOpen,
  Heart,
  ShieldCheck,
  Stethoscope,
  ArrowRight
} from 'lucide-react';
import { authApi, type Product, type Category, type User as UserType } from '../services/api';
import { BrowseProducts } from './BrowseProducts';
import { MedicalAI } from './MedicalAI';

interface LandingPageProps {
  products: Product[];
  categories: Category[];
  onLoginSuccess: (user: UserType) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  products,
  categories,
  onLoginSuccess
}) => {
  const [activeTab, setActiveTab] = useState<'public' | 'login'>('public');
  
  // Login Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Veuillez saisir votre identifiant et votre mot de passe.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const user = await authApi.login({ 
        username: username.trim(), 
        password: password.trim() 
      });
      onLoginSuccess(user);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data || 
        "Une erreur est survenue lors de la connexion. Vérifiez vos identifiants."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans overflow-x-hidden selection:bg-teal-600 selection:text-white">
      
      {/* 1. TOP NAVBAR BRANDING (LIGHT HEALTH THEME) */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-45 border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-teal-600 to-teal-400 text-white flex items-center justify-center shadow-md shadow-teal-500/10">
              <Pill className="h-5.5 w-5.5 animate-pulse" />
            </div>
            <div>
              <span className="font-black text-base tracking-wider uppercase font-mono text-slate-800 block">VitalStock</span>
              <span className="text-[9px] text-teal-600 font-extrabold uppercase tracking-widest leading-none">Officine Rabat</span>
            </div>
          </div>

          {/* Nav items */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActiveTab('public');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="rounded-xl bg-slate-100 text-slate-800 border border-slate-200/50 px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
            >
              Accueil & Catalogue
            </button>
            <button
              onClick={() => {
                const element = document.getElementById('catalog-section');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setActiveTab('public');
                }
              }}
              className="hidden sm:inline-flex rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-655 hover:text-slate-800 px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
            >
              Rechercher un Médicament
            </button>
          </div>

        </div>
      </header>

      {/* 2. BODY WORKSPACE */}
      <div className="flex-1 flex flex-col">
        
        {activeTab === 'public' ? (
          
          /* PUBLIC VISITOR INTERFACE - LIGHT THEME */
          <div className="flex-col animate-fadeIn duration-250">
            
            {/* HERO SECTION WITH ANIME BACKGROUND & GRADIENTS */}
            <section className="relative bg-gradient-to-b from-teal-50/50 via-white to-white py-16 md:py-24 border-b border-slate-100 overflow-hidden">
              
              {/* Blurred colored circles for glowing effect */}
              <div className="absolute top-1/4 left-1/10 w-72 h-72 rounded-full bg-teal-400/5 blur-[100px] pointer-events-none" />
              <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-emerald-400/5 blur-[120px] pointer-events-none" />
              
              <div className="max-w-5xl mx-auto px-4 text-center space-y-6 relative z-10">
                
                {/* Micro-badge */}
                <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-100 px-3.5 py-1 text-teal-700 text-[10px] font-extrabold uppercase tracking-widest">
                  <Heart className="h-3.5 w-3.5 text-teal-600" />
                  <span>Officine Digitale Rabat</span>
                </div>

                {/* Main Slogan */}
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-800 tracking-tight leading-[1.1] max-w-4xl mx-auto">
                  Votre pharmacie de confiance, <br />
                  <span className="bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                    accessible en un clic
                  </span>
                </h1>

                {/* Subtext description */}
                <p className="text-xs md:text-sm text-slate-500 leading-relaxed font-medium max-w-2xl mx-auto">
                  Consultez la disponibilité immédiate de vos traitements à Rabat en temps réel. 
                  Notre catalogue public sécurisé vous permet de rechercher vos médicaments avant de vous 
                  déplacer, garantissant un service rapide et sans mauvaise surprise.
                </p>

                {/* CTA Buttons */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                  <button
                    onClick={() => {
                      const element = document.getElementById('catalog-section');
                      element?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl bg-teal-600 hover:bg-teal-700 px-6 py-3.5 text-xs font-bold text-white transition-all shadow-md shadow-teal-500/20 hover:scale-[1.02] active:scale-100 cursor-pointer"
                  >
                    <span>Consulter le Catalogue</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href="tel:+212500000000"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 px-6 py-3.5 text-xs font-bold text-slate-700 transition-all cursor-pointer"
                  >
                    <Phone className="h-4 w-4 text-teal-600" />
                    <span>Nous appeler (+212 500-000000)</span>
                  </a>
                </div>

              </div>

            </section>

            {/* SERVICES HIGHLIGHTS GRID */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Card 1 */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4 hover:border-teal-500/20 transition-all hover:translate-y-[-4px] duration-300 group shadow-sm shadow-slate-100/50">
                  <div className="h-11 w-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 group-hover:bg-teal-600 group-hover:text-white transition-all">
                    <ShieldCheck className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-teal-700 transition-colors">Traçabilité & Qualité</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium font-sans">
                    Tous nos lots de médicaments font l'objet d'un suivi automatisé. Nous vérifions scrupuleusement 
                    les dates et l'authenticité de chaque boîte délivrée à Rabat.
                  </p>
                </div>

                {/* Card 2 */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4 hover:border-teal-500/20 transition-all hover:translate-y-[-4px] duration-300 group shadow-sm shadow-slate-100/50">
                  <div className="h-11 w-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 group-hover:bg-teal-600 group-hover:text-white transition-all">
                    <Stethoscope className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-teal-700 transition-colors">Conseil d'Experts</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    Nos docteurs en pharmacie vous accompagnent dans le suivi de vos ordonnances et vous fournissent 
                    des conseils thérapeutiques sur mesure pour chaque produit.
                  </p>
                </div>

                {/* Card 3 */}
                <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4 hover:border-teal-500/20 transition-all hover:translate-y-[-4px] duration-300 group shadow-sm shadow-slate-100/50">
                  <div className="h-11 w-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 group-hover:bg-teal-600 group-hover:text-white transition-all">
                    <Clock className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 group-hover:text-teal-700 transition-colors">Disponibilité Garantie</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                    Avec notre système VitalStock, vous savez immédiatement si le médicament dont vous avez besoin 
                    est disponible en rayon ou temporairement en rupture de stock.
                  </p>
                </div>

              </div>
            </section>

            {/* LOCATION DETAILS & INFOS (RABAT) - REARRANGED & GPS MAP REMOVED */}
            <section className="bg-slate-100/40 border-t border-b border-slate-200/50 py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <span className="text-teal-600 text-xs font-bold uppercase tracking-wider block">Où nous trouver</span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 leading-tight">
                    Une pharmacie ouverte au cœur de Rabat
                  </h2>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Notre officine de proximité est idéalement située sur l'avenue Mohamed V à Rabat. 
                    Nous vous accueillons tous les jours du lundi au samedi, et assurons les services de pharmacie 
                    de garde selon le calendrier officiel de la ville.
                  </p>
                </div>

                {/* Rabat details list widgets (3 columns layout) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                  
                  <div className="flex items-center gap-4 bg-white border border-slate-200/40 rounded-2xl p-4 shadow-sm shadow-slate-100/20 hover:shadow transition-shadow">
                    <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 shrink-0">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="text-xs">
                      <span className="font-semibold text-slate-400 block text-[9px] uppercase tracking-wider">Adresse</span>
                      <span className="font-bold text-slate-700">123 Avenue Mohamed V, Rabat, Maroc</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 bg-white border border-slate-200/40 rounded-2xl p-4 shadow-sm shadow-slate-100/20 hover:shadow transition-shadow">
                    <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 shrink-0">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div className="text-xs">
                      <span className="font-semibold text-slate-400 block text-[9px] uppercase tracking-wider">Horaires d'ouverture</span>
                      <span className="font-bold text-slate-700">Lundi - Samedi : 8h00 - 22h00</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 bg-white border border-slate-200/40 rounded-2xl p-4 shadow-sm shadow-slate-100/20 hover:shadow transition-shadow">
                    <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100 shrink-0">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div className="text-xs">
                      <span className="font-semibold text-slate-400 block text-[9px] uppercase tracking-wider">Téléphone / Assistance</span>
                      <span className="font-bold text-slate-700">+212 500-000000</span>
                    </div>
                  </div>

                </div>
              </div>
            </section>

            {/* CATALOG SEARCH SECTION (CLIENT ANCHOR) */}
            <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
              
              {/* Header section title */}
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-8">
                <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center border border-teal-100">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Disponibilité en Caisse</h2>
                  <p className="text-xs text-slate-400">Recherchez vos boîtes et consultez leur état de stock.</p>
                </div>
              </div>

              {/* Browse products public directory */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-md shadow-slate-100/40">
                <BrowseProducts 
                  products={products}
                  categories={categories}
                  isPublic={true}
                />
              </div>

            </section>

          </div>

        ) : (
          
          /* LOGIN CARD WORKSPACE FOR EMPLOYEES */
          <div className="max-w-md mx-auto py-20 px-4 animate-fadeIn duration-200">
            <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-2xl shadow-slate-100/80 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-teal-400" />
              
              {/* Header */}
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold text-slate-800">Portail Authentification</h3>
                <p className="text-xs text-slate-400 font-medium">Veuillez renseigner vos codes d'accès.</p>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 flex items-start gap-2.5 text-xs text-rose-700">
                  <ShieldAlert className="h-4.5 w-4.5 text-rose-500 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Login form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                
                {/* Username */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Identifiant</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Saisir identifiant (ex: admin)"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                      required
                      disabled={loading}
                    />
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Mot de passe</label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Saisir mot de passe"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all"
                      required
                      disabled={loading}
                    />
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 py-3 text-xs font-bold text-white transition-all shadow-md shadow-teal-500/10 cursor-pointer disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>Se connecter</span>
                  )}
                </button>

              </form>

              {/* Demo accounts credentials info helper */}
              <div className="border-t border-slate-100 pt-4 bg-slate-50 rounded-2xl p-4 text-[10px] text-slate-500 space-y-1">
                <span className="font-bold text-slate-700">Comptes de test disponibles :</span>
                <div className="grid grid-cols-3 gap-2 pt-1.5 font-mono">
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-600">Admin</p>
                    <p className="text-[9px] text-slate-400">admin / admin</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-600">Manager</p>
                    <p className="text-[9px] text-slate-400">manager / manager</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-600">Vendeur</p>
                    <p className="text-[9px] text-slate-400">vendeur / vendeur</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        )}

      </div>

      {/* 3. FOOTER PORTAL LINK (DARK ACCENT) */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-10 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 VitalStock. Tous droits réservés.</p>
          <p className="text-[10px] text-slate-500">Pharmacie de Garde - Avenue Mohamed V - Rabat - Assistance : +212 500-000000</p>
          
          {/* Subtle Portal Link */}
          <div className="pt-3">
            <button
              onClick={() => {
                setActiveTab(activeTab === 'login' ? 'public' : 'login');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 hover:text-teal-400 transition-colors cursor-pointer"
            >
              <span>{activeTab === 'login' ? "Retourner à l'Accueil Public" : "Accès Portail Personnel (Caisse)"}</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </footer>

      {/* Floating AI Medical Assistant */}
      <MedicalAI />

    </div>
  );
};
export default LandingPage;
