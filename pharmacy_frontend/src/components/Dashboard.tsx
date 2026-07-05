import React, { useState, useEffect } from 'react';
import { Loader2, Menu } from 'lucide-react';
import { 
  productApi, 
  categoryApi, 
  healthApi, 
  type Product, 
  type Category,
  type User as UserType
} from '../services/api';
import { ProductModal } from './ProductModal';
import { CategoryModal } from './CategoryModal';
import { Sidebar } from './Sidebar';
import { StatsView } from './StatsView';
import { CatalogView } from './CatalogView';
import { InventoryView } from './InventoryView';
import { SalesView } from './SalesView';
import { StockMovementsLog } from './StockMovementsLog';
import { SalesHistory } from './SalesHistory';
import { BrowseProducts } from './BrowseProducts';
import { LandingPage } from './LandingPage';
import { UserManagement } from './UserManagement';

export const Dashboard: React.FC = () => {
  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [health, setHealth] = useState<{ status: string; message: string } | null>(null);
  // Mobile Sidebar Drawer State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // Active Tab & Subtab filter (for stocks)
  const [activeTab, setActiveTab] = useState<'stats' | 'catalog' | 'inventory' | 'sales' | 'history' | 'traceability' | 'browse' | 'users'>('stats');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low-stock' | 'expiry'>('all');

  // Authentication & Session state
  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem('vitalstock_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Loading & Error States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<number | null>(null);

  // Fetch all initial dashboard data
  const fetchData = async (silent: boolean | unknown = false) => {
    const isSilent = silent === true;
    if (!isSilent) setLoading(true);
    setError(null);
    try {
      // 1. Fetch Status
      try {
        const statusRes = await healthApi.getStatus();
        setHealth(statusRes);
      } catch (err) {
        setHealth({ status: 'DOWN', message: 'Backend unreachable' });
      }

      // 2. Fetch categories and products in parallel
      const [productsData, categoriesData] = await Promise.all([
        productApi.getAll(),
        categoryApi.getAll()
      ]);

      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err: any) {
      console.error(err);
      setError("Impossible de charger les données. Vérifiez que l'API Spring Boot tourne sous le port 8080.");
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle Edit click
  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  // Handle Delete click
  const handleDeleteProduct = async (id: number) => {
    try {
      await productApi.delete(id);
      fetchData(true);
    } catch (err) {
      alert('Erreur lors de la suppression du médicament.');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await categoryApi.delete(id);
      setConfirmDeleteCategoryId(null);
      fetchData(true);
    } catch (err: any) {
      console.error(err);
      const errMsg = err.response?.data || 'Erreur lors de la suppression de la catégorie.';
      alert(errMsg);
    }
  };

  // Navigate trigger from stats cards to page tabs
  const handleNavigate = (
    tab: typeof activeTab, 
    filter?: typeof inventoryFilter
  ) => {
    setActiveTab(tab);
    if (filter) {
      setInventoryFilter(filter);
    } else {
      setInventoryFilter('all');
    }
  };

  // Alert Metrics to pass to Sidebar
  const lowStockCount = products.filter(
    (prod) => prod.stockQuantity <= prod.minStockAlert && prod.stockQuantity > 0
  ).length;

  const expiringCount = products.filter((prod) => {
    const today = new Date();
    const expiry = new Date(prod.expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(timeDiff / (1000 * 365 * 24)); // check if expiring
    return daysToExpiry > 0 && daysToExpiry <= 90;
  }).length;

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('vitalstock_user');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-teal-500 mx-auto" />
          <h2 className="text-sm font-bold text-white tracking-wide">Chargement du système VitalStock...</h2>
          <p className="text-xs text-slate-500">Connexion à la base de données Spring Boot...</p>
        </div>
      </div>
    );
  }

  // Public Landing Page Gate
  if (currentUser === null) {
    return (
      <LandingPage 
        products={products}
        categories={categories}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem('vitalstock_user', JSON.stringify(user));
          if (user.role === 'SELLER') {
            setActiveTab('browse');
          } else {
            setActiveTab('stats');
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row">
      
      {/* Mobile Sticky Header Bar (Hidden on Desktop) */}
      <header className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-35 border-b border-slate-800 shadow-sm print:hidden">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-1.5 hover:bg-slate-800 text-slate-350 hover:text-white transition-colors cursor-pointer"
          >
            <Menu className="h-5.5 w-5.5" />
          </button>
          <span className="font-bold text-xs tracking-wider uppercase font-mono text-teal-400">VitalStock</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Live API Health Dot Indicator */}
          <span className={`h-2 w-2 rounded-full ${
            health?.status === 'UP' ? 'bg-emerald-500' : 'bg-red-500 animate-ping'
          }`} />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
            {health?.status === 'UP' ? 'En ligne' : 'Hors-ligne'}
          </span>
        </div>
      </header>
      
      {/* 1. Left Sidebar Navigation Drawer */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        healthStatus={health?.status}
        lowStockCount={lowStockCount}
        expiringCount={expiringCount}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* 2. Main Content Workspace wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-y-auto">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
          
          {/* Global Connection Error notification banner */}
          {error && (
            <div className="mb-6 rounded-2xl bg-red-50 p-4 border border-red-100 text-red-800 flex items-center justify-between shadow-sm print:hidden">
              <div>
                <p className="font-semibold text-sm">Erreur de connexion</p>
                <p className="text-xs mt-0.5">{error}</p>
              </div>
              <button 
                onClick={() => fetchData()} 
                className="bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Réessayer
              </button>
            </div>
          )}

          {/* Active view routing switch */}
          {activeTab === 'stats' && (
            <StatsView 
              products={products}
              categories={categories}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'browse' && (
            <BrowseProducts 
              products={products}
              categories={categories}
            />
          )}

          {activeTab === 'catalog' && (
            <CatalogView 
              products={products}
              categories={categories}
              onAddProduct={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onAddCategory={() => setIsCategoryModalOpen(true)}
              onDeleteCategory={handleDeleteCategory}
              confirmDeleteCategoryId={confirmDeleteCategoryId}
              setConfirmDeleteCategoryId={setConfirmDeleteCategoryId}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView 
              products={products}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onRefresh={() => fetchData(true)}
              initialFilter={inventoryFilter}
            />
          )}

          {activeTab === 'sales' && (
            <SalesView 
              products={products}
              categories={categories}
              onSaleSuccess={() => fetchData(true)}
            />
          )}

          {activeTab === 'history' && (
            <SalesHistory />
          )}

          {activeTab === 'traceability' && (
            <StockMovementsLog />
          )}

          {activeTab === 'users' && currentUser.role === 'ADMIN' && (
            <UserManagement currentUser={currentUser} />
          )}

        </main>
      </div>

      {/* Product Modal Overlay */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSuccess={() => fetchData(true)}
        product={editingProduct}
        categories={categories}
        products={products}
      />

      {/* Category Modal Overlay */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={(newCat) => {
          setCategories(prev => [...prev, newCat]);
          fetchData(true);
        }}
      />

    </div>
  );
};
export default Dashboard;
