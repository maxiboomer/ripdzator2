import { useState, useCallback } from "react";
import RIPDList from "./RIPDList.jsx";
import RIPDApp from "./RIPDApp.jsx";
import { createRipd, getRipd, updateRipd } from "./api.js";

export default function App() {
  const [view, setView] = useState('list');
  const [ripdId, setRipdId] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const handleNew = useCallback(async () => {
    try {
      const rec = await createRipd(null); // server uses empty default
      setRipdId(rec.id);
      setInitialData(rec.dados || null);
      setLastSaved(null);
      setView('edit');
    } catch (e) {
      alert('Erro ao criar RIPD: ' + e.message);
    }
  }, []);

  const handleOpen = useCallback(async (id) => {
    try {
      const rec = await getRipd(id);
      setRipdId(rec.id);
      setInitialData(rec.dados || null);
      setLastSaved(new Date(rec.updated_at));
      setView('edit');
    } catch (e) {
      alert('Erro ao carregar RIPD: ' + e.message);
    }
  }, []);

  const handleSave = useCallback(async (data) => {
    setIsSaving(true);
    try {
      await updateRipd(ripdId, data);
      setLastSaved(new Date());
    } catch (e) {
      alert('Erro ao salvar: ' + e.message);
    } finally {
      setIsSaving(false);
    }
  }, [ripdId]);

  const handleBack = useCallback(() => {
    setView('list');
    setRipdId(null);
    setInitialData(null);
    setLastSaved(null);
  }, []);

  if (view === 'list') {
    return <RIPDList onNew={handleNew} onOpen={handleOpen} />;
  }

  return (
    <RIPDApp
      ripdId={ripdId}
      initialData={initialData}
      onSave={handleSave}
      onBack={handleBack}
      isSaving={isSaving}
      lastSaved={lastSaved}
    />
  );
}
