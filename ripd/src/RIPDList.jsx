import { useState, useEffect, useCallback } from "react";
import { listRipds, deleteRipd } from "./api.js";

const STATUS_CLASS = {
  "Em elaboração": "elaboracao",
  "Em análise": "analise",
  "Aprovado": "aprovado",
  "Publicado": "publicado",
};

const listCss = `
  .list-wrap { max-width: 1100px; margin: 0 auto; padding: 2.5rem 2rem; }
  .list-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 12px; }
  .list-title { font-size: 22px; font-weight: 600; color: var(--color-text-primary); display: flex; align-items: center; gap: 10px; font-family: 'IBM Plex Sans', sans-serif; }
  .list-sub { font-size: 13px; color: var(--color-text-secondary); margin-bottom: 1.75rem; font-family: 'IBM Plex Sans', sans-serif; }
  .list-table-wrap { background: var(--color-background-primary); border: 0.5px solid var(--color-border-tertiary); border-radius: 10px; overflow: hidden; }
  .list-table { width: 100%; border-collapse: collapse; font-size: 13px; font-family: 'IBM Plex Sans', sans-serif; }
  .list-th { font-size: 11px; font-weight: 500; color: var(--color-text-tertiary); text-align: left; padding: 10px 14px; border-bottom: 0.5px solid var(--color-border-secondary); letter-spacing: 0.05em; text-transform: uppercase; background: var(--color-background-secondary); }
  .list-td { padding: 11px 14px; border-bottom: 0.5px solid var(--color-border-tertiary); vertical-align: middle; color: var(--color-text-primary); }
  .list-tr:last-child .list-td { border-bottom: none; }
  .list-tr:hover .list-td { background: var(--color-background-secondary); }
  .list-empty { text-align: center; padding: 3rem 1rem; color: var(--color-text-tertiary); font-family: 'IBM Plex Sans', sans-serif; }
  .list-empty-icon { font-size: 40px; margin-bottom: 0.75rem; opacity: 0.4; }
  .list-empty-text { font-size: 14px; }
  .list-action-btn { background: none; border: none; cursor: pointer; padding: 4px 8px; border-radius: 5px; font-size: 15px; line-height: 1; transition: background 0.12s; }
  .list-action-btn.edit { color: #185FA5; }
  .list-action-btn.edit:hover { background: #E6F1FB; }
  .list-action-btn.del { color: #A32D2D; }
  .list-action-btn.del:hover { background: #FCEBEB; }
  .list-confirm { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; }
  .list-confirm-yes { background: #FCEBEB; color: #A32D2D; border: 0.5px solid #e8a0a0; border-radius: 4px; padding: 2px 8px; cursor: pointer; font-size: 12px; font-family: 'IBM Plex Sans', sans-serif; }
  .list-confirm-no  { background: none; color: var(--color-text-secondary); border: 0.5px solid var(--color-border-secondary); border-radius: 4px; padding: 2px 8px; cursor: pointer; font-size: 12px; font-family: 'IBM Plex Sans', sans-serif; }
  .new-btn { font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; color: white; background: #185FA5; border: none; border-radius: 6px; padding: 9px 20px; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; font-weight: 500; }
  .new-btn:hover { background: #0C447C; }
  .note-info { background: #E6F1FB; border-left: 3px solid #185FA5; padding: 0.7rem 1rem; font-size: 12.5px; color: #185FA5; line-height: 1.6; margin-bottom: 1.5rem; font-family: 'IBM Plex Sans', sans-serif; }
`;

export default function RIPDList({ onNew, onOpen }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    listRipds()
      .then(data => { setRows(data); setError(null); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    await deleteRipd(id);
    setConfirmId(null);
    load();
  };

  const fmt = (iso) => iso ? new Date(iso).toLocaleDateString('pt-BR') : '—';

  return (
    <>
      <style>{listCss}</style>
      <div className="list-wrap">
        <div className="list-header">
          <div className="list-title">
            <i className="ti ti-shield-lock" style={{ fontSize: 22, color: '#185FA5' }} aria-hidden="true" />
            RIPD · Setor Público
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, background: '#E6F1FB', color: '#185FA5', padding: '2px 9px', borderRadius: 20 }}>LGPD art. 38</span>
          </div>
          <button className="new-btn" onClick={onNew}>
            <i className="ti ti-plus" aria-hidden="true" />Novo RIPD
          </button>
        </div>
        <div className="list-sub">Relatórios de Impacto à Proteção de Dados Pessoais — Res. CD/ANPD nº 2/2022</div>
        <div className="note-info">
          <strong>Como usar:</strong> clique em <strong>Novo RIPD</strong> para iniciar um relatório, preencha as 12 seções e salve. Seus documentos ficam armazenados no banco de dados e podem ser retomados a qualquer momento.
        </div>
        {error && (
          <div style={{ background: '#FCEBEB', border: '0.5px solid #e8a0a0', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: '#A32D2D', marginBottom: 16, fontFamily: 'IBM Plex Sans, sans-serif' }}>
            <i className="ti ti-alert-circle" style={{ marginRight: 6 }} />Erro ao conectar ao banco de dados: {error}
          </div>
        )}
        <div className="list-table-wrap">
          {loading ? (
            <div className="list-empty">
              <div className="list-empty-icon"><i className="ti ti-loader-2" /></div>
              <div className="list-empty-text">Carregando…</div>
            </div>
          ) : rows.length === 0 ? (
            <div className="list-empty">
              <div className="list-empty-icon"><i className="ti ti-file-off" /></div>
              <div className="list-empty-text">Nenhum RIPD cadastrado ainda.<br />Clique em <strong>Novo RIPD</strong> para começar.</div>
            </div>
          ) : (
            <table className="list-table">
              <thead>
                <tr>
                  <th className="list-th">Código</th>
                  <th className="list-th">Nome da atividade</th>
                  <th className="list-th">Órgão</th>
                  <th className="list-th">Status</th>
                  <th className="list-th">Atualizado</th>
                  <th className="list-th" style={{ width: 80 }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.id} className="list-tr" style={{ cursor: 'pointer' }} onClick={() => onOpen(r.id)}>
                    <td className="list-td" style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--color-text-secondary)' }}>{r.codigo || '—'}</td>
                    <td className="list-td" style={{ fontWeight: 500 }}>{r.nome || <span style={{ color: 'var(--color-text-tertiary)' }}>(sem nome)</span>}</td>
                    <td className="list-td" style={{ color: 'var(--color-text-secondary)' }}>{r.orgao || '—'}</td>
                    <td className="list-td">
                      <span className={`status-chip ${STATUS_CLASS[r.status] || 'elaboracao'}`}>{r.status}</span>
                    </td>
                    <td className="list-td" style={{ color: 'var(--color-text-secondary)', fontFamily: 'IBM Plex Mono, monospace', fontSize: 12 }}>{fmt(r.updated_at)}</td>
                    <td className="list-td" onClick={e => e.stopPropagation()}>
                      {confirmId === r.id ? (
                        <span className="list-confirm">
                          Excluir?
                          <button className="list-confirm-yes" onClick={() => handleDelete(r.id)}>Sim</button>
                          <button className="list-confirm-no" onClick={() => setConfirmId(null)}>Não</button>
                        </span>
                      ) : (
                        <>
                          <button className="list-action-btn edit" title="Abrir" onClick={() => onOpen(r.id)}><i className="ti ti-pencil" /></button>
                          <button className="list-action-btn del" title="Excluir" onClick={() => setConfirmId(r.id)}><i className="ti ti-trash" /></button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
