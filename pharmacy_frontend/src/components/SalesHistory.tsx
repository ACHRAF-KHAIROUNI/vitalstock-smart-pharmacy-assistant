import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  RefreshCw, 
  Calendar, 
  Clock, 
  Printer, 
  X, 
  AlertCircle, 
  Loader2,
  ChevronRight
} from 'lucide-react';
import { saleApi, type Sale } from '../services/api';
import { InvoicePrint } from './InvoicePrint';

export const SalesHistory: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal receipt states
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const fetchSales = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await saleApi.getAll();
      // Sort sales by date descending (newest first)
      const sorted = data.sort((a, b) => {
        const dateA = a.saleDate ? new Date(a.saleDate).getTime() : 0;
        const dateB = b.saleDate ? new Date(b.saleDate).getTime() : 0;
        return dateB - dateA;
      });
      setSales(sorted);
    } catch (err: any) {
      console.error(err);
      setError("Impossible de charger l'historique des ventes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  // Format Date and Time
  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return { date: '—', time: '' };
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

  // Filter sales
  const getFilteredSales = () => {
    if (searchQuery.trim() === '') return sales;

    const q = searchQuery.toLowerCase();
    return sales.filter(
      (s) =>
        (s.id && `fac-${s.id}`.includes(q)) ||
        (s.clientName && s.clientName.toLowerCase().includes(s.clientName.toLowerCase().includes(q) ? q : '')) ||
        (s.prescriptionDetails && s.prescriptionDetails.toLowerCase().includes(q))
    );
  };

  const filteredSales = getFilteredSales();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Search & Refresh Section */}
      <section className="bg-white rounded-2xl border border-slate-100 p-6 shadow-md shadow-slate-100/40 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        <div className="space-y-1 self-start md:self-auto">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <FileText className="h-5 w-5 text-teal-600" />
            Historique des Ventes & Reçus
          </h3>
          <p className="text-xs text-slate-400 font-medium">Recherchez d'anciennes transactions et réimprimez les reçus clients.</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          
          {/* Search bar input */}
          <div className="relative flex-1 md:flex-initial">
            <input
              type="text"
              placeholder="Rechercher facture (ex: fac-5) ou patient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-[280px] rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2 text-xs text-slate-700 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100 transition-all shadow-sm"
            />
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
          </div>

          {/* Refresh button */}
          <button
            onClick={fetchSales}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer disabled:opacity-50 shrink-0"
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

      {/* Sales Logs Table Grid */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-md shadow-slate-100/40 overflow-hidden">
        {loading ? (
          <div className="py-24 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
            <span className="text-sm font-medium">Chargement des transactions...</span>
          </div>
        ) : error ? (
          <div className="py-20 text-center text-slate-400 max-w-sm mx-auto space-y-4">
            <AlertCircle className="h-10 w-10 text-red-400 mx-auto" />
            <p className="text-sm font-medium text-slate-700">{error}</p>
            <button
              onClick={fetchSales}
              className="rounded-xl bg-teal-600 text-white font-semibold text-xs px-4 py-2 hover:bg-teal-700 transition-colors cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="py-24 text-center text-slate-400">
            <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600 text-sm">Aucune vente enregistrée</p>
            <p className="text-xs text-slate-400 mt-1">Les ventes effectuées depuis la caisse s'afficheront ici.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs text-slate-500">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                <tr>
                  <th scope="col" className="px-6 py-4">Réf Facture</th>
                  <th scope="col" className="px-6 py-4">Date / Heure</th>
                  <th scope="col" className="px-6 py-4">Patient / Client</th>
                  <th scope="col" className="px-6 py-4 text-center">Articles</th>
                  <th scope="col" className="px-6 py-4 text-right">Montant TTC</th>
                  <th scope="col" className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredSales.map((sale) => {
                  const dt = formatDateTime(sale.saleDate);
                  const itemsCount = sale.items?.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0;
                  
                  return (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                      
                      {/* Invoice Reference */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-slate-700">
                        #FAC-{sale.id}
                      </td>

                      {/* Date & Time */}
                      <td className="px-6 py-4 whitespace-nowrap">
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
                      </td>

                      {/* Client Name */}
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {sale.clientName}
                      </td>

                      {/* Articles Count */}
                      <td className="px-6 py-4 whitespace-nowrap text-center font-medium">
                        {itemsCount} {itemsCount > 1 ? 'articles' : 'article'}
                      </td>

                      {/* Total Amount TTC */}
                      <td className="px-6 py-4 whitespace-nowrap text-right font-bold text-slate-800">
                        {(sale.totalAmount || 0).toFixed(2)} DH
                      </td>

                      {/* Actions cell */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => setSelectedSale(sale)}
                          className="inline-flex items-center gap-1 bg-teal-50 text-teal-700 border border-teal-100 hover:bg-teal-600 hover:text-white rounded-lg px-2.5 py-1.5 text-[10px] font-bold tracking-wide uppercase transition-all shadow-sm cursor-pointer"
                        >
                          <span>Voir Reçu</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Invoice Viewer Overlay Modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 print:p-0">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all duration-300 print:shadow-none print:border-none print:p-0 print:m-0">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <h4 className="font-bold text-slate-800 text-base">Aperçu du Reçu Client</h4>
              <button
                onClick={() => setSelectedSale(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Receipt Content */}
            <div className="py-4 overflow-y-auto max-h-[70vh] print:max-h-none print:py-0">
              <InvoicePrint sale={selectedSale} />
            </div>

            {/* Modal Footer Controls */}
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 print:hidden">
              <button
                onClick={() => setSelectedSale(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Fermer
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-700 transition-colors shadow-md shadow-teal-100 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Imprimer</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
