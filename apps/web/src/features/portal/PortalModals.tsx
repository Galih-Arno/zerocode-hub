import { Printer, X } from "lucide-react";
import { InvoiceA4Sheet } from "./InvoiceA4Sheet";

export interface PortalOrder {
  id: string;
  order_number: string;
  customer_name: string;
  pic_name: string;
  pic_email: string;
  product_slug: string;
  product_name: string;
  plan_name: string;
  billing_cycle: string;
  subtotal_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_proof_note?: string;
  rejection_reason?: string;
  status: string;
  invoice_number?: string;
  license_key?: string;
  license_status?: string;
  valid_until?: string | null;
  active_modules?: string[];
  provisioning_status?: string;
  instance_url?: string | null;
  created_at: string;
}

export interface RenewalPlan {
  plan_code: string;
  product_slug: string;
  name: string;
  billing_cycle: string;
  price_idr: number;
}

const fmtRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

interface ModalProps {
  renewTarget: PortalOrder | null;
  onCloseRenew: () => void;
  plans: RenewalPlan[];
  selectedPlanCode: string;
  onSelectPlanCode: (code: string) => void;
  renewBusy: boolean;
  onSubmitRenewal: () => void;
  printOrder: PortalOrder | null;
  onClosePrint: () => void;
}

export function PortalModals({
  renewTarget, onCloseRenew, plans, selectedPlanCode, onSelectPlanCode,
  renewBusy, onSubmitRenewal, printOrder, onClosePrint,
}: ModalProps) {
  return (
    <>
      {renewTarget && (
        <div className="no-print fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="zc-neu-card zc-neu-stagger rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-900">Perpanjang Masa Aktif Lisensi</h3>
              <button onClick={() => onCloseRenew()} className="zc-neu-btn p-1.5 rounded-full text-slate-600 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Serial Key <span className="font-mono-code font-bold text-indigo-700">{renewTarget.license_key}</span> akan tetap sama dan masa aktifnya langsung bertambah setelah pembayaran dikonfirmasi.
            </p>
            <div className="space-y-2.5">
              {plans
                .filter((p) => p.product_slug === renewTarget.product_slug)
                .map((p) => (
                  <label
                    key={p.plan_code}
                    className={`flex items-center justify-between rounded-2xl p-3.5 cursor-pointer transition-all ${
                      selectedPlanCode === p.plan_code ? "zc-neu-card ring-2 ring-indigo-600" : "zc-neu-inset"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input type="radio" name="renew_plan" checked={selectedPlanCode === p.plan_code} onChange={() => onSelectPlanCode(p.plan_code)} />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-500">{p.billing_cycle === "MONTHLY" ? "+1 Bulan" : "+1 Tahun"}</p>
                      </div>
                    </div>
                    <span className="font-mono-code text-xs font-extrabold text-slate-900">{fmtRp(p.price_idr)}</span>
                  </label>
                ))}
            </div>
            <button type="button" disabled={renewBusy || !selectedPlanCode} onClick={onSubmitRenewal} className="zc-neu-btn-primary w-full rounded-2xl disabled:opacity-50 py-3 text-xs font-bold cursor-pointer">
              {renewBusy ? "Membuat Tagihan Perpanjangan..." : "Buat Order Perpanjangan Sekarang"}
            </button>
          </div>
        </div>
      )}

      {printOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-[210mm] mx-auto space-y-4">
            <div className="no-print zc-neu-card flex items-center justify-between rounded-2xl px-4 py-3">
              <span className="font-mono-code text-xs font-bold text-slate-800">
                Salinan Invoice Resmi • {printOrder.invoice_number}
              </span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => window.print()} className="zc-neu-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer">
                  <Printer className="h-3.5 w-3.5" /> Cetak / Simpan PDF
                </button>
                <button type="button" onClick={() => onClosePrint()} className="zc-neu-btn rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                  Tutup
                </button>
              </div>
            </div>
            <InvoiceA4Sheet
              invoiceNumber={printOrder.invoice_number || printOrder.order_number}
              status={printOrder.status === "COMPLETED" ? "PAID" : "UNPAID"}
              clientName={printOrder.customer_name}
              clientEmail={printOrder.pic_email}
              issueDate={printOrder.created_at}
              dueDate={printOrder.created_at}
              items={[
                {
                  id: "1",
                  description: `${printOrder.product_name} — ${printOrder.plan_name} (${printOrder.license_key || printOrder.order_number})`,
                  qty: 1,
                  unitPrice: printOrder.subtotal_amount || printOrder.total_amount,
                },
              ]}
              discount={printOrder.discount_amount || 0}
              notes="Salinan resmi yang diunduh mandiri dari Portal Pelanggan ZEROCODE."
            />
          </div>
        </div>
      )}
    </>
  );
}
