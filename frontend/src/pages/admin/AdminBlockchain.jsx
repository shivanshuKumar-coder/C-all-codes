import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, ShieldAlert, Beaker, Boxes } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { getBlockchain, validateChain, tamperDemo } from "../../services/api";

export default function AdminBlockchain() {
  const [chain, setChain] = useState([]);
  const [validation, setValidation] = useState(null);

  const load = () => {
    getBlockchain().then((d) => setChain(d.chain || []));
    validateChain().then(setValidation);
  };

  useEffect(load, []);

  const doValidate = async () => {
    const r = await validateChain();
    setValidation(r);
    toast[r.valid ? "success" : "error"](r.valid ? "Blockchain Valid" : "Blockchain Tampered");
  };
  const doTamper = async () => {
    const r = await tamperDemo();
    if (r.tampered) {
      setValidation(r.validation);
      toast.error("Demo tamper: " + r.validation.reason);
    } else toast.info(r.message);
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Ledger</div>
          <h1 className="font-heading font-bold text-3xl md:text-4xl">Blockchain</h1>
        </div>
        <div className="flex gap-3">
          <button
            onClick={doValidate}
            data-testid="admin-validate-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
          >
            <ShieldCheck size={14} /> Validate
          </button>
          <button
            onClick={doTamper}
            data-testid="admin-tamper-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10"
          >
            <Beaker size={14} /> Simulate Tamper
          </button>
        </div>
      </div>

      {validation && (
        <div
          className={`glass rounded-2xl p-4 mb-6 flex items-center gap-3 ${
            validation.valid ? "border-emerald-400/30" : "border-rose-400/30"
          }`}
        >
          {validation.valid ? (
            <ShieldCheck className="text-emerald-400" />
          ) : (
            <ShieldAlert className="text-rose-400" />
          )}
          <div>
            <div className="font-heading">
              {validation.valid ? "Blockchain Valid" : "Blockchain Tampered"}
            </div>
            <div className="text-white/60 text-sm">{validation.reason}</div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {chain.map((b) => (
          <div key={b.index} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Boxes size={16} />
                </div>
                <div>
                  <div className="font-heading">
                    Block #{b.index} {b.index === 0 && "· Genesis"}
                  </div>
                  <div className="text-white/50 text-xs">{b.candidate_name}</div>
                </div>
              </div>
              <div className="text-xs text-white/40 font-mono">
                {new Date(b.timestamp).toLocaleString()}
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-3 font-mono text-xs">
              <div>
                <div className="text-white/40 mb-1">Voter Hash</div>
                <div className="break-all text-white/80">{b.voter_hash}</div>
              </div>
              <div>
                <div className="text-white/40 mb-1">Prev Hash</div>
                <div className="break-all text-white/70">{b.previous_hash}</div>
              </div>
              <div className="md:col-span-2">
                <div className="text-white/40 mb-1">Current Hash</div>
                <div className="break-all text-emerald-300">{b.current_hash}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
}
