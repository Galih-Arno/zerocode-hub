export function notifyError(message: string) {
  const id = "zc-toast-host";
  let host = document.getElementById(id);
  if (!host) {
    host = document.createElement("div");
    host.id = id;
    host.className = "fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.className = "rounded-xl border-2 border-slate-900 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900 shadow-[4px_4px_0_0_#0f172a]";
  el.textContent = message;
  host.appendChild(el);
  window.setTimeout(() => el.remove(), 4500);
}

export function confirmDialog(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/40 p-4";
    const card = document.createElement("div");
    card.className = "w-full max-w-sm rounded-2xl border-2 border-slate-900 bg-[#f4f3ee] p-5 shadow-[6px_6px_0_0_#0f172a] space-y-4";
    const text = document.createElement("p");
    text.className = "text-sm font-medium text-slate-900";
    text.textContent = message;
    const actions = document.createElement("div");
    actions.className = "flex justify-end gap-2";
    const btnCancel = document.createElement("button");
    btnCancel.type = "button";
    btnCancel.textContent = "Batal";
    btnCancel.className = "rounded-xl border-2 border-slate-900 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 cursor-pointer";
    const btnOk = document.createElement("button");
    btnOk.type = "button";
    btnOk.textContent = "Ya, Lanjutkan";
    btnOk.className = "rounded-xl border-2 border-slate-900 bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer";
    const done = (ok: boolean) => { backdrop.remove(); resolve(ok); };
    btnCancel.onclick = () => done(false);
    btnOk.onclick = () => done(true);
    actions.append(btnCancel, btnOk);
    card.append(text, actions);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  });
}
