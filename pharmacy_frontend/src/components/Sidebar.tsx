import React from 'react';
import { 
  LayoutDashboard, 
  Pill, 
  Package, 
  ShoppingCart, 
  FileText, 
  Activity, 
  Server,
  X,
  LayoutGrid,
  Users
} from 'lucide-react';
import { type User as UserType } from '../services/api';

interface SidebarProps {
  activeTab: 'stats' | 'catalog' | 'inventory' | 'sales' | 'history' | 'traceability' | 'browse' | 'users';
  setActiveTab: (tab: 'stats' | 'catalog' | 'inventory' | 'sales' | 'history' | 'traceability' | 'browse' | 'users') => void;
  healthStatus?: string;
  lowStockCount: number;
  expiringCount: number;
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserType;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  healthStatus,
  lowStockCount,
  expiringCount,
  isOpen,
  onClose,
  currentUser,
  onLogout
}) => {
  const menuItems = [
    {
      id: 'stats' as const,
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      badge: 0
    },
    {
      id: 'browse' as const,
      label: 'Parcourir les Produits',
      icon: LayoutGrid,
      badge: 0
    },
    {
      id: 'catalog' as const,
      label: 'Catalogue & Catégories',
      icon: Pill,
      badge: 0
    },
    {
      id: 'inventory' as const,
      label: 'Stocks & Alertes',
      icon: Package,
      badge: lowStockCount + expiringCount
    },
    {
      id: 'sales' as const,
      label: 'Caisse (Vente)',
      icon: ShoppingCart,
      badge: 0
    },
    {
      id: 'history' as const,
      label: 'Historique Ventes',
      icon: FileText,
      badge: 0
    },
    {
      id: 'traceability' as const,
      label: 'Traçabilité Mouvements',
      icon: Activity,
      badge: 0
    },
    {
      id: 'users' as const,
      label: 'Utilisateurs',
      icon: Users,
      badge: 0
    }
  ];

  // Role-based navigation item filtering
  const visibleItems = menuItems.filter((item) => {
    if (currentUser.role === 'SELLER') {
      return ['browse', 'sales', 'history'].includes(item.id);
    }
    if (currentUser.role === 'MANAGER') {
      return item.id !== 'users';
    }
    return true; // ADMIN has access to everything
  });

  return (
    <>
      {/* Backdrop overlay for mobile drawer menu */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm md:hidden transition-opacity duration-350"
        />
      )}

      {/* Sidebar container sliding transition */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col h-screen border-r border-slate-800 transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen print:hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Sidebar Header Logo */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-500 p-2 text-white shadow-md shadow-teal-500/20">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-white text-sm tracking-wide leading-tight">VitalStock</h1>
              <span className="text-[10px] text-teal-400 font-semibold tracking-wider uppercase font-mono">PANEL PRO</span>
            </div>
          </div>

          {/* Close button for mobile views */}
          <button
            onClick={onClose}
            className="md:hidden rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation menu */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onClose(); // Automatically close drawer on click (mobile)
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                  isActive 
                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/10' 
                    : 'hover:bg-slate-800 hover:text-white text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className={`inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                    isActive ? 'bg-white text-teal-700' : 'bg-red-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer (voir votre profil) */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20">
          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl p-3">
            <div className="h-8 w-8 rounded-full bg-teal-600 text-white font-black flex items-center justify-center text-xs shrink-0 border border-teal-500/20">
              {currentUser.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate" title={currentUser.fullName}>
                {currentUser.fullName}
              </p>
              <p className="text-[9px] text-teal-400 uppercase tracking-widest font-extrabold font-mono mt-0.5">
                {currentUser.role === 'ADMIN' ? 'Administrateur' : currentUser.role === 'MANAGER' ? 'Manager' : 'Vendeur'}
              </p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full mt-2.5 rounded-xl border border-slate-800/80 bg-slate-950/30 hover:bg-rose-950/20 hover:border-rose-900/40 py-2 text-center text-[10px] font-bold text-slate-400 hover:text-rose-450 hover:shadow-sm transition-all cursor-pointer"
          >
            Se déconnecter
          </button>
        </div>

        {/* Connection Status / Health indicator footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-[10px] font-medium text-slate-400">Statut API</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${
                healthStatus === 'UP' 
                  ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' 
                  : 'bg-red-500 animate-ping'
              }`} />
              <span className={`text-[10px] font-bold uppercase ${
                healthStatus === 'UP' ? 'text-emerald-500' : 'text-red-500'
              }`}>
                {healthStatus === 'UP' ? 'Connecté' : 'Hors-ligne'}
              </span>
            </div>
          </div>
        </div>

      </aside>
    </>
  );
};
export default Sidebar;
