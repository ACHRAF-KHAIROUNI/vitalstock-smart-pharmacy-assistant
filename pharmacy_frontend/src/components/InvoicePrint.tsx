import React from 'react';
import { type Sale } from '../services/api';

interface InvoicePrintProps {
  sale: Sale;
}

export const InvoicePrint: React.FC<InvoicePrintProps> = ({ sale }) => {
  // Calculations
  const totalTTC = sale.totalAmount || 0;
  const totalHT = totalTTC / 1.20;
  const totalTVA = totalTTC - totalHT;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('fr-FR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="printable-invoice" className="font-mono text-slate-800 text-xs p-4 bg-white border border-slate-200 rounded-xl space-y-4 max-w-md mx-auto">
      
      {/* Dynamic print-only style tag override */}
      <style>{`
        @media print {
          /* Hide screen overflow and prevent extra empty pages */
          html, body {
            height: 100% !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          /* Hide all other DOM elements */
          body * {
            visibility: hidden !important;
          }

          /* Render ONLY the receipt card and its child text nodes */
          #printable-invoice, #printable-invoice * {
            visibility: visible !important;
          }

          /* Position receipt exactly at the top-left margin box of page 1 */
          #printable-invoice {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          /* Ensure single page thermal print layout */
          #printable-invoice {
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Invoice Header */}
      <div className="text-center border-b border-dashed border-slate-300 pb-3">
        <h2 className="text-sm font-bold tracking-wider uppercase">VITALSTOCK</h2>
        <p className="text-[10px] text-slate-500">Service Pharmaceutique & Médical</p>
        <p className="text-[10px] text-slate-500 mt-0.5">Tél : +212 500-000000</p>
      </div>

      {/* Sale Info */}
      <div className="space-y-1 text-[10px] border-b border-dashed border-slate-300 pb-3">
        <div className="flex justify-between">
          <span className="font-bold">Facture N°:</span>
          <span>#FAC-{sale.id || 'TEMP'}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Date:</span>
          <span>{formatDate(sale.saleDate)}</span>
        </div>
        <div className="flex justify-between">
          <span className="font-bold">Patient:</span>
          <span className="truncate max-w-[180px]">{sale.clientName}</span>
        </div>
        {sale.prescriptionDetails && (
          <div className="flex flex-col border-t border-slate-100 pt-1.5 mt-1.5 text-slate-500">
            <span className="font-bold text-slate-600 text-[9px] uppercase tracking-wider">Ordonnance :</span>
            <span className="italic whitespace-pre-line mt-0.5">{sale.prescriptionDetails}</span>
          </div>
        )}
      </div>

      {/* Items Listing */}
      <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
        <div className="grid grid-cols-12 font-bold border-b border-slate-200 pb-1 text-[10px]">
          <span className="col-span-6">Désignation</span>
          <span className="col-span-2 text-center">Qté</span>
          <span className="col-span-2 text-right">P.U</span>
          <span className="col-span-2 text-right">Total</span>
        </div>

        {sale.items?.map((item) => {
          const qty = item.quantity || 0;
          const uPrice = item.unitPrice || item.product?.price || 0;
          const itemTotal = qty * uPrice;

          return (
            <div key={item.id || item.product?.id} className="grid grid-cols-12 text-[10px] py-0.5">
              <div className="col-span-6 truncate font-medium">
                {item.product?.name}
              </div>
              <span className="col-span-2 text-center">{qty}</span>
              <span className="col-span-2 text-right">{uPrice.toFixed(2)}</span>
              <span className="col-span-2 text-right font-bold">{itemTotal.toFixed(2)}</span>
            </div>
          );
        })}
      </div>

      {/* Financial Breakdown */}
      <div className="space-y-1.5 text-[10px] pt-1">
        <div className="flex justify-between">
          <span>Total HT :</span>
          <span>{totalHT.toFixed(2)} DH</span>
        </div>
        <div className="flex justify-between">
          <span>TVA (20%) :</span>
          <span>{totalTVA.toFixed(2)} DH</span>
        </div>
        <div className="flex justify-between text-xs font-bold border-t border-double border-slate-400 pt-2">
          <span>TOTAL TTC :</span>
          <span>{totalTTC.toFixed(2)} DH</span>
        </div>
      </div>

      {/* Footer message */}
      <div className="text-center border-t border-dashed border-slate-300 pt-3 mt-4 text-[9px] text-slate-500">
        <p className="uppercase tracking-wider">Merci pour votre confiance</p>
        <p className="mt-0.5">Facture générée via VitalStock</p>
      </div>

    </div>
  );
};
export default InvoicePrint;
