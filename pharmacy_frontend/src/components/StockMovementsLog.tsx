import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  SlidersHorizontal, 
  Search, 
  RefreshCw, 
  Layers, 
  Calendar,
  Clock,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { stockMovementApi, type StockMovement } from '../services/api';

export const StockMovementsLog: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMovements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await stockMovementApi.getAll();
      setMovements(data);
    } catch (err: any) {
      console.error(err);
      setError("Impossible de charger l'historique des mouvements de stock.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovements();
  }, []);

  // Format datetime
  const formatDateTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return {
        date: date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        time: date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
    } catch {
      return { date: dateStr, time: '' };
    }
  };

  // Filtered movements
  const getFilteredMovements = () => {
    let list = movements;

    // Type filter
    if (selectedType !== 'all') {
      list = list.filter((m) => m.type === selectedType);
    }

    // Search query filter
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.product.name.toLowerCase().includes(q) ||
          m.product.barcode.includes(q) ||
          (m.description && m.description.toLowerCase().includes(q))
      );
    }

    return list;
  };

  const filteredMovements = getFilteredMovements();

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header card */}
      <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-md shadow-slate-100/40 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Title */}
        <div className="space-y-1 self-start md:self-auto">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Layers className="h-5 w-5 text-teal-600" />
            Traçabilité & Historique des Stocks
          </h3>
          <p className="text-xs text-slate-400 font-medium">Suivi complet des entrées, sorties et ajustements manuels.</p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          
          {/* Search bar input */}
          <div className="relative flex-1 sm:flex-initial">
            <input
              type="text"
              placeholder="Rechercher médicament, code-barres..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-[260px] rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
          </div>

          {/* Type dropdown */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full sm:w-[160px] rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-xs text-slate-600 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm appearance-none cursor-pointer"
            >
              <option value="all">Tous les types</option>
              <option value="ENTREE">Entrées (Réapprovisionnement)</option>
              <option value="SORTIE">Sorties (Ventes)</option>
              <option value="AJUSTEMENT">Ajustements Manuels</option>
            </select>
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
          </div>

          {/* Reload button */}
          <button
            onClick={fetchMovements}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            title="Recharger l'historique"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>Actualiser</span>
              </>
            )}
          </button>

        </div>
      </section>

      {/* Audit Log Table */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-md shadow-slate-100/40 overflow-hidden">
        {loading ? (
          <div className="py-24 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
            <span className="text-sm font-medium">Chargement de l'audit log...</span>
          </div>
        ) : error ? (
          <div className="py-20 text-center text-slate-400 max-w-sm mx-auto space-y-4">
            <AlertCircle className="h-10 w-10 text-red-400 mx-auto" />
            <p className="text-sm font-medium text-slate-700">{error}</p>
            <button
              onClick={fetchMovements}
              className="rounded-xl bg-teal-600 text-white font-semibold text-xs px-4 py-2 hover:bg-teal-700 transition-colors cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        ) : filteredMovements.length === 0 ? (
          <div className="py-24 text-center text-slate-400">
            <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600 text-sm">Aucun mouvement enregistré</p>
            <p className="text-xs text-slate-400 mt-1">Créez un produit ou effectuez une vente pour voir l'historique.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs text-slate-500">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th scope="col" className="px-6 py-4">Date / Heure</th>
                  <th scope="col" className="px-6 py-4">Médicament (Batch)</th>
                  <th scope="col" className="px-6 py-4">Code-barres</th>
                  <th scope="col" className="px-6 py-4 text-center">Type</th>
                  <th scope="col" className="px-6 py-4 text-right">Quantité</th>
                  <th scope="col" className="px-6 py-4 pl-12">Motif / Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredMovements.map((move) => {
                  const dt = formatDateTime(move.movementDate);
                  
                  // Style configurations per movement type
                  let typeBadge = '';
                  let typeLabel = '';
                  let qtyColor = '';
                  let qtySign = '';
                  let iconElement = null;

                  if (move.type === 'ENTREE') {
                    typeBadge = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                    typeLabel = 'Entrée';
                    qtyColor = 'text-emerald-600 font-bold';
                    qtySign = '+';
                    iconElement = <ArrowUpRight className="h-3 w-3 inline mr-1 shrink-0" />;
                  } else if (move.type === 'SORTIE') {
                    typeBadge = 'bg-red-50 text-red-700 border-red-100';
                    typeLabel = 'Sortie';
                    qtyColor = 'text-red-600 font-bold';
                    qtySign = ''; // quantity already has negative sign in DB
                    iconElement = <ArrowDownRight className="h-3 w-3 inline mr-1 shrink-0" />;
                  } else {
                    typeBadge = 'bg-blue-50 text-blue-700 border-blue-100';
                    typeLabel = 'Ajustement';
                    qtyColor = move.quantity >= 0 ? 'text-blue-600 font-bold' : 'text-slate-600 font-bold';
                    qtySign = move.quantity >= 0 ? '+' : '';
                    iconElement = <SlidersHorizontal className="h-2.5 w-2.5 inline mr-1 shrink-0" />;
                  }

                  return (
                    <tr key={move.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      {/* DateTime cell */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col">
                            <span className="font-semibold text-slate-700 flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-slate-400" />
                              {dt.date}
                            </span>
                            <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Clock className="h-3 w-3 text-slate-350" />
                              {dt.time}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Product details */}
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        <div className="flex flex-col">
                          <span>{move.product?.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono font-medium mt-0.5">ID Lot: #{move.product?.id}</span>
                        </div>
                      </td>

                      {/* Barcode */}
                      <td className="px-6 py-4 font-mono text-slate-500 font-medium">
                        {move.product?.barcode}
                      </td>

                      {/* Type Badge */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${typeBadge}`}>
                          {iconElement}
                          {typeLabel}
                        </span>
                      </td>

                      {/* Quantity change */}
                      <td className={`px-6 py-4 whitespace-nowrap text-right text-xs ${qtyColor}`}>
                        {qtySign}{move.quantity}
                      </td>

                      {/* Description / Reason */}
                      <td className="px-6 py-4 text-slate-600 pl-12 max-w-[280px] truncate" title={move.description}>
                        {move.description || '—'}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
};
