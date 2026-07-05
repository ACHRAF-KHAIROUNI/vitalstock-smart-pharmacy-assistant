import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  AlertTriangle, 
  Calendar, 
  ArrowUpRight, 
  TrendingUp, 
  PackageCheck,
  Clock,
  Layers,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import { saleApi, type Product, type Category, type Sale } from '../services/api';

interface StatsViewProps {
  products: Product[];
  categories: Category[];
  onNavigate: (
    tab: 'stats' | 'catalog' | 'inventory' | 'sales' | 'history' | 'traceability', 
    filter?: 'all' | 'low-stock' | 'expiry'
  ) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ 
  products, 
  categories, 
  onNavigate 
}) => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loadingSales, setLoadingSales] = useState(true);

  useEffect(() => {
    const fetchSalesData = async () => {
      try {
        const data = await saleApi.getAll();
        // Sort: newest first
        const sorted = data.sort((a, b) => {
          const dateA = a.saleDate ? new Date(a.saleDate).getTime() : 0;
          const dateB = b.saleDate ? new Date(b.saleDate).getTime() : 0;
          return dateB - dateA;
        });
        setSales(sorted);
      } catch (err) {
        console.error("Erreur lors de la récupération des ventes pour les stats:", err);
      } finally {
        setLoadingSales(false);
      }
    };
    fetchSalesData();
  }, [products]);

  // 1. Calculations for Inventory
  const totalLots = products.length;
  const uniqueProductsCount = new Set(products.map((p) => p.barcode)).size;
  
  const totalInventoryValue = products.reduce((acc, prod) => {
    return acc + (prod.price * prod.stockQuantity);
  }, 0);

  const lowStockCount = products.filter(
    (prod) => prod.stockQuantity <= prod.minStockAlert && prod.stockQuantity > 0
  ).length;

  const outOfStockCount = products.filter((prod) => prod.stockQuantity === 0).length;

  const expiringCount = products.filter((prod) => {
    const today = new Date();
    const expiry = new Date(prod.expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysToExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return daysToExpiry > 0 && daysToExpiry <= 90;
  }).length;

  const expiredCount = products.filter((prod) => {
    const today = new Date();
    const expiry = new Date(prod.expiryDate);
    return expiry.getTime() <= today.getTime();
  }).length;

  // 2. Calculations for Sales
  const totalSalesRevenue = sales.reduce((acc, sale) => acc + (sale.totalAmount || 0), 0);
  const totalSalesCount = sales.length;
  const recentSales = sales.slice(0, 5);

  // 3. Category distribution (value and items count)
  const categoryDistribution = categories.map((cat) => {
    const catProducts = products.filter((p) => p.category?.id === cat.id);
    const count = catProducts.length;
    const value = catProducts.reduce((sum, p) => sum + (p.price * p.stockQuantity), 0);
    return {
      name: cat.name,
      count,
      value
    };
  }).sort((a, b) => b.value - a.value);

  // 4. Generate data points for 7-day line chart
  const getSalesOverLast7Days = () => {
    const days: { label: string; key: string; amount: number }[] = [];
    const today = new Date();
    
    // Create label list for past 7 days (including today)
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const label = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
      const key = d.toDateString();
      days.push({ label, key, amount: 0 });
    }

    // Accumulate sales total per matched day
    sales.forEach((sale) => {
      if (!sale.saleDate) return;
      const saleDayStr = new Date(sale.saleDate).toDateString();
      const match = days.find((day) => day.key === saleDayStr);
      if (match) {
        match.amount += sale.totalAmount || 0;
      }
    });

    return days;
  };

  const chartData = getSalesOverLast7Days();
  const maxChartValue = Math.max(...chartData.map(d => d.amount), 200);

  // Calculate coordinates for SVG rendering (viewBox: 600 x 220)
  // X range: 50 to 550, Y range: 30 to 170
  const points = chartData.map((d, i) => {
    const x = 50 + i * (500 / 6);
    const y = 170 - (d.amount / maxChartValue) * 130; // Max height scaling
    return { x, y };
  });

  // Calculate smooth cubic Bezier curve path string
  const linePath = points.reduce((path, pt, i) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = points[i - 1];
    const cpX1 = prev.x + (pt.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (pt.x - prev.x) / 2;
    const cpY2 = pt.y;
    return `${path} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${pt.x} ${pt.y}`;
  }, "");

  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} 170 L ${points[0].x} 170 Z` 
    : "";

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn duration-200">
      
      {/* Page Header */}
      <header className="flex justify-between items-center border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tableau de Bord</h2>
          <p className="text-xs text-slate-400 font-medium">Vue d'ensemble financière, indicateurs de stock et performances.</p>
        </div>
        <button
          onClick={() => onNavigate('sales')}
          className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-700 active:bg-teal-800 transition-colors shadow-md shadow-teal-100 cursor-pointer"
        >
          <ArrowUpRight className="h-4 w-4" />
          <span>Nouvelle Vente</span>
        </button>
      </header>

      {/* Stats Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Inventory Value */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-md shadow-slate-100/40 hover:shadow-lg transition-all flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Valeur Stock</span>
            <h4 className="text-2xl font-bold text-slate-800">
              {totalInventoryValue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
            </h4>
            <p className="text-xs text-slate-500">
              {totalLots} lots ({uniqueProductsCount} médicaments uniques)
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3.5 text-emerald-600">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Sales Revenue */}
        <div 
          onClick={() => onNavigate('history')}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-md shadow-slate-100/40 hover:shadow-lg transition-all flex items-center justify-between cursor-pointer group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ventes Totales</span>
            <h4 className="text-2xl font-bold text-teal-600 group-hover:text-teal-700 transition-colors">
              {totalSalesRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} DH
            </h4>
            <p className="text-xs text-slate-500">
              {totalSalesCount} transactions enregistrées
            </p>
          </div>
          <div className="rounded-xl bg-teal-50 p-3.5 text-teal-600">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Stock alerts */}
        <div 
          onClick={() => onNavigate('inventory', 'low-stock')}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-md shadow-slate-100/40 hover:shadow-lg transition-all flex items-center justify-between cursor-pointer group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Stock Critique</span>
            <h4 className="text-2xl font-bold text-amber-600 group-hover:text-amber-700 transition-colors">
              {lowStockCount}
            </h4>
            <p className="text-xs text-slate-500">
              {outOfStockCount} articles en rupture de stock
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3.5 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Expiring alerts */}
        <div 
          onClick={() => onNavigate('inventory', 'expiry')}
          className="rounded-2xl border border-slate-100 bg-white p-6 shadow-md shadow-slate-100/40 hover:shadow-lg transition-all flex items-center justify-between cursor-pointer group"
        >
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Lots Périmés / Alertes</span>
            <h4 className="text-2xl font-bold text-red-600 group-hover:text-red-700 transition-colors">
              {expiredCount} <span className="text-xs font-normal text-slate-450">({expiringCount} à péremption)</span>
            </h4>
            <p className="text-xs text-slate-500">
              Périment dans moins de 90 jours
            </p>
          </div>
          <div className="rounded-xl bg-red-50 p-3.5 text-red-600">
            <Calendar className="h-6 w-6" />
          </div>
        </div>

      </section>

      {/* SVG Line / Revenue Curve Chart Panel */}
      <section className="bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-50 pb-3">
          <div className="space-y-0.5">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <BarChart3 className="h-4.5 w-4.5 text-teal-600" />
              Évolution du Chiffre d'Affaires
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">Recettes quotidiennes TTC cumulées sur les 7 derniers jours.</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-teal-50 px-2 py-0.5 text-[9px] font-bold text-teal-700 border border-teal-100">
            <span>7 Jours Actifs</span>
          </div>
        </div>

        {/* Native Responsive Chart Graphic */}
        <div className="w-full overflow-hidden">
          {loadingSales ? (
            <div className="py-20 text-center text-xs text-slate-400">Chargement du graphique...</div>
          ) : (
            <svg 
              viewBox="0 0 600 220" 
              className="w-full h-auto overflow-visible select-none"
            >
              <defs>
                {/* Area Gradient fill */}
                <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#0d9488" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Y-axis gridlines (25%, 50%, 75%, 100%) */}
              {[0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const yGrid = 170 - pct * 130;
                return (
                  <g key={idx}>
                    <line 
                      x1="50" 
                      y1={yGrid} 
                      x2="550" 
                      y2={yGrid} 
                      stroke="#f8fafc" 
                      strokeWidth="1.5"
                    />
                    <line 
                      x1="50" 
                      y1={yGrid} 
                      x2="550" 
                      y2={yGrid} 
                      stroke="#f1f5f9" 
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text 
                      x="42" 
                      y={yGrid + 3} 
                      textAnchor="end" 
                      className="fill-slate-400 font-sans text-[8px] font-bold tracking-wider"
                    >
                      {(maxChartValue * pct).toFixed(0)} DH
                    </text>
                  </g>
                );
              })}

              {/* Baseline Y=0 */}
              <line x1="50" y1="170" x2="550" y2="170" stroke="#cbd5e1" strokeWidth="1" />

              {/* Area path gradient fill */}
              {areaPath && (
                <path d={areaPath} fill="url(#chartAreaGradient)" />
              )}

              {/* Line path stroke */}
              {linePath && (
                <path 
                  d={linePath} 
                  fill="none" 
                  stroke="#0d9488" 
                  strokeWidth="2.5" 
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* X-axis labels (days of the week) */}
              {chartData.map((d, i) => {
                const x = 50 + i * (500 / 6);
                return (
                  <text 
                    key={i} 
                    x={x} 
                    y="190" 
                    textAnchor="middle" 
                    className="fill-slate-500 font-sans text-[8px] font-bold uppercase tracking-wider"
                  >
                    {d.label}
                  </text>
                );
              })}

              {/* Data points (hover interactive) */}
              {points.map((pt, i) => (
                <g key={i} className="group/dot cursor-pointer">
                  {/* Outer glow ring on hover */}
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r="8" 
                    className="fill-teal-500/20 opacity-0 group-hover/dot:opacity-100 transition-opacity duration-150" 
                  />
                  {/* Inner dot */}
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r="3.5" 
                    className="fill-teal-600 stroke-white stroke-2 shadow-sm" 
                  />
                  {/* Data value label directly on top */}
                  {chartData[i].amount > 0 && (
                    <text 
                      x={pt.x} 
                      y={pt.y - 8} 
                      textAnchor="middle" 
                      className="fill-teal-900 bg-teal-50 font-sans text-[8px] font-extrabold"
                    >
                      {chartData[i].amount.toFixed(0)} DH
                    </text>
                  )}
                  {/* Browser hover native tooltip */}
                  <title>{`${chartData[i].amount.toFixed(2)} DH`}</title>
                </g>
              ))}

            </svg>
          )}
        </div>

      </section>

      {/* Main Stats breakdown Layout (Recent Transactions + Category Dist) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Recent Activity Transactions */}
        <section className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-teal-600" />
                Ventes Récentes
              </h3>
              <button 
                onClick={() => onNavigate('history')}
                className="text-[11px] font-bold text-teal-600 hover:text-teal-700 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <span>Tout afficher</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>

            {loadingSales ? (
              <div className="py-12 text-center text-xs text-slate-400">Chargement...</div>
            ) : recentSales.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">Aucune transaction enregistrée.</div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recentSales.map((sale) => (
                  <div key={sale.id} className="py-3 flex items-center justify-between text-xs hover:bg-slate-55/35 px-1 rounded-lg transition-colors">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-700">#FAC-{sale.id}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{formatDate(sale.saleDate)}</span>
                      </div>
                      <p className="text-slate-500 font-medium truncate" title={sale.clientName}>
                        Patient: {sale.clientName}
                      </p>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <span className="font-bold text-slate-800 block">{(sale.totalAmount || 0).toFixed(2)} DH</span>
                      <span className="text-[10px] font-medium text-slate-400">
                        {sale.items?.length || 0} {sale.items?.length === 1 ? 'article' : 'articles'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 rounded-xl p-3 text-[11px]">
            <div className="flex items-center gap-2 text-slate-500">
              <PackageCheck className="h-4.5 w-4.5 text-teal-600" />
              <span>Besoin d'encaisser un client ?</span>
            </div>
            <button
              onClick={() => onNavigate('sales')}
              className="font-bold text-teal-700 hover:text-teal-800 flex items-center gap-0.5 cursor-pointer"
            >
              Accéder à la caisse
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Right: Category Distribution */}
        <section className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-md shadow-slate-100/40 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Layers className="h-4.5 w-4.5 text-teal-600" />
              Valeur Stock par Catégorie
            </h3>
          </div>

          <div className="space-y-4 max-h-[310px] overflow-y-auto pr-1">
            {categories.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">Aucune catégorie existante.</div>
            ) : (
              categoryDistribution.map((dist, idx) => {
                // Calculate percentage of total inventory value
                const percent = totalInventoryValue > 0 ? (dist.value / totalInventoryValue) * 100 : 0;
                
                return (
                  <div key={idx} className="space-y-1 text-xs">
                    <div className="flex justify-between items-center text-slate-700 font-medium">
                      <span>{dist.name}</span>
                      <span className="font-bold text-slate-850">
                        {dist.value.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} DH 
                        <span className="text-[10px] text-slate-400 font-normal ml-1">({dist.count} lots)</span>
                      </span>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-teal-500 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

      </div>

    </div>
  );
};
export default StatsView;
