import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import AdminLayout from "../../layouts/AdminLayout";
import { getCandidates, addCandidate, updateCandidate, deleteCandidate } from "../../services/api";

const empty = { name: "", party: "", symbol: "", manifesto: "", image_url: "" };

export default function AdminCandidates() {
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', data }

  const load = () => getCandidates().then(setList);
  useEffect(() => {
    load();
  }, []);

  const openAdd = () => setModal({ mode: "add", data: empty });
  const openEdit = (c) => setModal({ mode: "edit", data: c });

  const submit = async (e) => {
    e.preventDefault();
    const d = modal.data;
    if (!d.name || !d.party || !d.symbol || !d.image_url) {
      toast.error("Fill all required fields");
      return;
    }
    try {
      if (modal.mode === "add") {
        await addCandidate(d);
        toast.success("Candidate added");
      } else {
        await updateCandidate(d.id, d);
        toast.success("Candidate updated");
      }
      setModal(null);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Error saving");
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await deleteCandidate(c.id);
      toast.success("Deleted");
      load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Failed to delete");
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-cyan-300 mb-2">Manage</div>
          <h1 className="font-heading font-bold text-3xl md:text-4xl">Candidates</h1>
        </div>
        <button
          onClick={openAdd}
          data-testid="add-candidate-btn"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
        >
          <Plus size={16} /> Add Candidate
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((c) => (
          <div key={c.id} className="glass rounded-3xl overflow-hidden" data-testid={`admin-candidate-${c.id}`}>
            <img src={c.image_url} alt="" className="w-full h-44 object-cover" />
            <div className="p-5">
              <div className="text-cyan-300 text-xs uppercase tracking-widest">{c.party}</div>
              <div className="font-heading font-semibold text-lg">{c.name}</div>
              <div className="text-white/50 text-xs mb-4">Symbol: {c.symbol}</div>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(c)}
                  data-testid={`edit-candidate-${c.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full text-sm bg-white/5 border border-white/10 hover:bg-white/10"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  onClick={() => remove(c)}
                  data-testid={`delete-candidate-${c.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-full text-sm bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
            onClick={() => setModal(null)}
          >
            <motion.form
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onSubmit={submit}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong rounded-3xl p-8 w-full max-w-lg relative"
              data-testid="candidate-form-modal"
            >
              <button
                type="button"
                onClick={() => setModal(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center"
              >
                <X size={16} />
              </button>
              <h3 className="font-heading font-bold text-2xl mb-6">
                {modal.mode === "add" ? "Add candidate" : "Edit candidate"}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  ["name", "Name"],
                  ["party", "Party"],
                  ["symbol", "Symbol"],
                  ["image_url", "Image URL"],
                ].map(([k, l]) => (
                  <div key={k}>
                    <label className="text-xs uppercase tracking-widest text-white/50 mb-1 block">
                      {l}
                    </label>
                    <input
                      value={modal.data[k]}
                      onChange={(e) =>
                        setModal({ ...modal, data: { ...modal.data, [k]: e.target.value } })
                      }
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-blue-400/60"
                      data-testid={`candidate-input-${k}`}
                    />
                  </div>
                ))}
                <div className="md:col-span-2">
                  <label className="text-xs uppercase tracking-widest text-white/50 mb-1 block">
                    Manifesto
                  </label>
                  <textarea
                    rows={3}
                    value={modal.data.manifesto}
                    onChange={(e) =>
                      setModal({ ...modal, data: { ...modal.data, manifesto: e.target.value } })
                    }
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 outline-none focus:border-blue-400/60"
                    data-testid="candidate-input-manifesto"
                  />
                </div>
              </div>
              <button
                type="submit"
                data-testid="candidate-form-submit"
                className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
              >
                {modal.mode === "add" ? "Add candidate" : "Save changes"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
