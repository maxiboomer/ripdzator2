import { useState, useCallback } from "react";

const STEPS = [
  { id: "cabecalho", label: "Identificação", icon: "ti-file-description" },
  { id: "sec1", label: "Atividade", icon: "ti-building-government" },
  { id: "sec2", label: "Dados", icon: "ti-database" },
  { id: "sec3", label: "Fluxo", icon: "ti-route" },
  { id: "sec4", label: "Proporcionalidade", icon: "ti-scale" },
  { id: "sec5", label: "Princípios", icon: "ti-list-check" },
  { id: "sec6", label: "Direitos", icon: "ti-users" },
  { id: "sec7", label: "Riscos", icon: "ti-alert-triangle" },
  { id: "sec8", label: "Salvaguardas", icon: "ti-shield-check" },
  { id: "sec9", label: "Risco Residual", icon: "ti-chart-bar" },
  { id: "sec10", label: "Consultas", icon: "ti-message-dots" },
  { id: "sec11", label: "Decisão", icon: "ti-gavel" },
];

const PRINCIPLES = [
  "Finalidade — propósito legítimo, específico e explícito",
  "Adequação — compatibilidade com a finalidade declarada",
  "Necessidade — mínimo necessário",
  "Livre acesso — titulares podem consultar seus dados",
  "Qualidade dos dados — exatos, claros, atualizados",
  "Transparência — titulares informados sobre o tratamento",
  "Segurança — medidas técnicas e administrativas",
  "Prevenção — riscos mitigados antes do tratamento",
  "Não discriminação — sem fins discriminatórios ilícitos",
  "Responsabilização — evidências de conformidade",
];

const RIGHTS = [
  "Confirmação da existência do tratamento",
  "Acesso aos dados",
  "Correção de dados incompletos, inexatos ou desatualizados",
  "Anonimização, bloqueio ou eliminação de dados desnecessários",
  "Portabilidade (quando aplicável)",
  "Eliminação dos dados tratados com consentimento",
  "Informação sobre compartilhamento com terceiros",
  "Informação sobre possibilidade de não consentir e consequências",
  "Revisão de decisões automatizadas (art. 20)",
];

const RISK_CATEGORIES = [
  "Acesso não autorizado por funcionário (insider)",
  "Vazamento de dados por operador/contratado",
  "Violação de dados por ataque externo",
  "Uso dos dados para finalidade diversa da declarada",
  "Compartilhamento indevido com outro órgão sem base legal",
  "Discriminação algorítmica em decisão automatizada",
  "Re-identificação de dados anonimizados",
  "Retenção por prazo superior ao necessário",
  "Indisponibilidade dos dados",
  "Exposição de dados de grupos vulneráveis",
];

const RISK_LEVEL = (p, i) => {
  const n = p * i;
  if (n <= 4) return { label: "Baixo", color: "#639922" };
  if (n <= 9) return { label: "Médio", color: "#BA7517" };
  if (n <= 14) return { label: "Alto", color: "#D85A30" };
  return { label: "Crítico", color: "#A32D2D" };
};

const PROPORTIONALITY_QS = [
  "A finalidade poderia ser atingida com menos dados (minimização)?",
  "O prazo de retenção é o mínimo necessário?",
  "Os dados coletados são todos necessários, ou há campos desnecessários?",
  "Há meios menos invasivos para atingir o mesmo resultado?",
  "O tratamento é proporcional ao impacto sobre os titulares?",
];

const CONSULTEES = [
  "Encarregado (DPO)",
  "Assessoria jurídica / Procuradoria",
  "Área de Tecnologia da Informação / CISO",
  "Área de Segurança da Informação",
  "Área de Gestão de Pessoas",
  "Representantes dos titulares",
  "Órgão de controle interno",
];

const BASE_LEGAL_OPTIONS = [
  "Cumprimento de obrigação legal (art. 7º, II)",
  "Execução de políticas públicas (art. 7º, III)",
  "Exercício regular de direitos (art. 7º, VI)",
  "Proteção da vida (art. 7º, VII)",
  "Tutela da saúde (art. 7º, VIII)",
  "Outra — especificar",
];

const DATA_CATEGORIES = [
  { label: "Identificação pessoal", examples: "Nome, CPF, data de nascimento", sensitive: false },
  { label: "Contato", examples: "E-mail, telefone, endereço", sensitive: false },
  { label: "Dados profissionais", examples: "Vínculo empregatício, cargo", sensitive: false },
  { label: "Saúde", examples: "CID, laudos, receitas", sensitive: true },
  { label: "Origem racial ou étnica", examples: "Autodeclaração", sensitive: true },
  { label: "Biométricos", examples: "Impressão digital, reconhecimento facial", sensitive: true },
  { label: "Crianças/Adolescentes", examples: "Qualquer dado de < 18 anos", sensitive: false, vulnerable: true },
  { label: "Idosos", examples: "Qualquer dado de ≥ 60 anos", sensitive: false, vulnerable: true },
];

function initRipd() {
  return {
    cabecalho: { codigo: "", nome: "", orgao: "", unidade: "", encarregado: "", equipe: "", data: "", versao: "1.0", proxRevisao: "", status: "Em elaboração" },
    sec1: { descricao: "", finalidade: "", baseLegal: "", norma: "", justificativa: "" },
    sec2: { categorias: DATA_CATEGORIES.map(c => ({ ...c, checked: false, vulnerable: c.vulnerable || false })), volume: "", retencao: [{ dado: "", prazo: "", fundamento: "", destino: "" }] },
    sec3: { fluxo: [{ fase: "Coleta", desc: "", sistema: "", local: "" }, { fase: "Armazenamento", desc: "", sistema: "", local: "" }, { fase: "Uso/Processamento", desc: "", sistema: "", local: "" }, { fase: "Compartilhamento", desc: "", sistema: "", local: "" }, { fase: "Eliminação/Anonimização", desc: "", sistema: "", local: "" }], operadores: [{ nome: "", tipo: "", papel: "", instrumento: "", dpa: "" }] },
    sec4: { respostas: PROPORTIONALITY_QS.map(q => ({ pergunta: q, resposta: "" })) },
    sec5: { principios: PRINCIPLES.map(p => ({ principio: p, como: "" })) },
    sec6: { direitos: RIGHTS.map(r => ({ direito: r, como: "", canal: "", prazo: "" })) },
    sec7: { riscos: RISK_CATEGORIES.map((r, i) => ({ id: `R${String(i + 1).padStart(3, "0")}`, risco: r, prob: 1, impacto: 1, controle: "" })) },
    sec8: { salvaguardas: RISK_CATEGORIES.map((r, i) => ({ id: `R${String(i + 1).padStart(3, "0")}`, tecnica: "", administrativa: "", organizacional: "", responsavel: "", prazo: "", residual: "" })) },
    sec9: { parecer: "" },
    sec10: { consultas: CONSULTEES.map(c => ({ parte: c, data: "", contribuicao: "", documento: "" })) },
    sec11: { decisao: "", modificacoes: [{ modificacao: "", responsavel: "", prazo: "" }], aprovador: "", dataAprovacao: "", publicacaoUrl: "", publicacaoData: "", partesSup: "", fundSup: "" },
  };
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --brand: #185FA5;
    --brand-light: #E6F1FB;
    --brand-mid: #378ADD;
    --danger: #A32D2D;
    --warn: #BA7517;
    --success: #3B6D11;
    --text-primary: var(--color-text-primary);
    --text-secondary: var(--color-text-secondary);
    --text-tertiary: var(--color-text-tertiary);
    --bg-primary: var(--color-background-primary);
    --bg-secondary: var(--color-background-secondary);
    --border: var(--color-border-tertiary);
    --border-mid: var(--color-border-secondary);
    --font: 'IBM Plex Sans', sans-serif;
    --mono: 'IBM Plex Mono', monospace;
    --r: var(--border-radius-md);
    --rl: var(--border-radius-lg);
  }
  body { font-family: var(--font); background: transparent; color: var(--text-primary); }

  .app { display: grid; grid-template-columns: 220px 1fr; min-height: 600px; }

  .sidebar { border-right: 0.5px solid var(--border); padding: 1.5rem 0; position: sticky; top: 0; max-height: 100vh; overflow-y: auto; }
  .sidebar-title { font-size: 11px; font-weight: 500; letter-spacing: 0.08em; color: var(--text-tertiary); text-transform: uppercase; padding: 0 1.25rem 0.75rem; }
  .step-btn { display: flex; align-items: center; gap: 10px; width: 100%; padding: 0.55rem 1.25rem; background: none; border: none; cursor: pointer; font-family: var(--font); font-size: 13px; color: var(--text-secondary); text-align: left; transition: background 0.15s; border-left: 2px solid transparent; }
  .step-btn:hover { background: var(--bg-secondary); color: var(--text-primary); }
  .step-btn.active { background: var(--brand-light); color: var(--brand); border-left-color: var(--brand); font-weight: 500; }
  .step-btn i { font-size: 16px; flex-shrink: 0; }
  .step-num { font-family: var(--mono); font-size: 11px; color: var(--text-tertiary); margin-left: auto; }
  .step-btn.active .step-num { color: var(--brand); }

  .main { padding: 2rem; }
  .section-header { margin-bottom: 1.5rem; }
  .section-tag { font-family: var(--mono); font-size: 11px; color: var(--brand); letter-spacing: 0.05em; margin-bottom: 0.4rem; }
  .section-title { font-size: 20px; font-weight: 500; color: var(--text-primary); margin-bottom: 0.4rem; }
  .section-sub { font-size: 13px; color: var(--text-secondary); line-height: 1.6; }

  .card { background: var(--bg-primary); border: 0.5px solid var(--border); border-radius: var(--rl); padding: 1.25rem; margin-bottom: 1rem; }
  .card-title { font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 8px; }
  .card-title i { font-size: 16px; }

  .field { margin-bottom: 1rem; }
  .field label { display: block; font-size: 12px; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.3rem; letter-spacing: 0.02em; }
  .field input, .field select, .field textarea { width: 100%; font-family: var(--font); font-size: 14px; }
  .field textarea { min-height: 80px; resize: vertical; }
  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .field-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }

  .note { background: #E6F1FB; border-left: 3px solid var(--brand); border-radius: 0; padding: 0.75rem 1rem; font-size: 12.5px; color: #185FA5; line-height: 1.6; margin-bottom: 1rem; }

  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { font-size: 11px; font-weight: 500; color: var(--text-tertiary); text-align: left; padding: 8px 10px; border-bottom: 0.5px solid var(--border-mid); letter-spacing: 0.04em; }
  td { padding: 8px 10px; border-bottom: 0.5px solid var(--border); vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  .td-input { font-family: var(--font); font-size: 13px; width: 100%; background: none; border: none; color: var(--text-primary); outline: none; padding: 2px 0; }
  .td-input:focus { background: var(--bg-secondary); border-radius: 4px; padding: 2px 4px; }
  .td-textarea { font-family: var(--font); font-size: 12px; width: 100%; background: none; border: none; color: var(--text-primary); outline: none; resize: none; min-height: 50px; padding: 2px 0; line-height: 1.5; }
  .td-textarea:focus { background: var(--bg-secondary); border-radius: 4px; padding: 2px 4px; }

  .risk-badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; color: white; }
  .risk-score { font-family: var(--mono); font-size: 15px; font-weight: 500; }

  .slider-wrap { display: flex; align-items: center; gap: 10px; }
  .slider-wrap input[type=range] { flex: 1; }
  .slider-val { font-family: var(--mono); font-size: 14px; font-weight: 500; min-width: 20px; text-align: center; }

  .checkbox-row { display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; border-bottom: 0.5px solid var(--border); }
  .checkbox-row:last-child { border-bottom: none; }
  .checkbox-row input[type=checkbox] { margin-top: 2px; flex-shrink: 0; }
  .checkbox-info { flex: 1; }
  .checkbox-label { font-size: 13px; font-weight: 500; color: var(--text-primary); }
  .checkbox-sub { font-size: 12px; color: var(--text-secondary); margin-top: 2px; }
  .badge { display: inline-block; padding: 1px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; margin-left: 6px; }
  .badge-red { background: #FCEBEB; color: #A32D2D; }
  .badge-amber { background: #FAEEDA; color: #854F0B; }

  .add-btn { font-family: var(--font); font-size: 13px; color: var(--brand); background: none; border: 0.5px dashed var(--brand-mid); border-radius: var(--r); padding: 6px 14px; cursor: pointer; display: flex; align-items: center; gap: 6px; margin-top: 0.5rem; }
  .add-btn:hover { background: var(--brand-light); }

  .remove-btn { font-family: var(--font); font-size: 12px; color: var(--danger); background: none; border: none; cursor: pointer; padding: 2px 6px; border-radius: var(--r); opacity: 0.6; }
  .remove-btn:hover { opacity: 1; background: #FCEBEB; }

  .nav-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 2rem; padding-top: 1.5rem; border-top: 0.5px solid var(--border); }
  .btn-secondary { font-family: var(--font); font-size: 13px; color: var(--text-secondary); background: var(--bg-secondary); border: 0.5px solid var(--border-mid); border-radius: var(--r); padding: 8px 18px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
  .btn-secondary:hover { color: var(--text-primary); }
  .btn-primary { font-family: var(--font); font-size: 13px; color: white; background: var(--brand); border: none; border-radius: var(--r); padding: 8px 18px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
  .btn-primary:hover { background: #0C447C; }
  .btn-export { font-family: var(--font); font-size: 13px; color: var(--success); background: #EAF3DE; border: 0.5px solid #639922; border-radius: var(--r); padding: 8px 18px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
  .btn-export:hover { background: #C0DD97; }

  .decision-opt { border: 0.5px solid var(--border); border-radius: var(--r); padding: 12px 16px; cursor: pointer; margin-bottom: 8px; display: flex; align-items: flex-start; gap: 12px; transition: border-color 0.15s; }
  .decision-opt:hover { border-color: var(--border-mid); }
  .decision-opt.selected { border-color: var(--brand); background: var(--brand-light); }
  .decision-opt-title { font-size: 14px; font-weight: 500; color: var(--text-primary); }
  .decision-opt-sub { font-size: 12px; color: var(--text-secondary); margin-top: 3px; line-height: 1.5; }

  .progress-bar-wrap { height: 3px; background: var(--border); border-radius: 2px; margin-bottom: 2rem; }
  .progress-bar { height: 3px; background: var(--brand); border-radius: 2px; transition: width 0.3s; }

  .review-section { margin-bottom: 1.5rem; }
  .review-label { font-size: 11px; font-weight: 500; color: var(--text-tertiary); letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 0.4rem; }
  .review-value { font-size: 14px; color: var(--text-primary); line-height: 1.6; }

  .status-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--mono); font-size: 12px; padding: 3px 10px; border-radius: 20px; }
  .status-chip.elaboracao { background: #FAEEDA; color: #854F0B; }
  .status-chip.analise { background: #E6F1FB; color: #185FA5; }
  .status-chip.aprovado { background: #EAF3DE; color: #3B6D11; }
  .status-chip.publicado { background: #E1F5EE; color: #0F6E56; }
`;

function Field({ label, children }) {
  return <div className="field"><label>{label}</label>{children}</div>;
}

function StepCabecalho({ data, setData }) {
  const upd = (k, v) => setData(d => ({ ...d, cabecalho: { ...d.cabecalho, [k]: v } }));
  const c = data.cabecalho;
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 0</div>
        <div className="section-title">Identificação do RIPD</div>
        <div className="section-sub">Metadados do documento, responsáveis e controle de versão.</div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-file-description" aria-hidden="true"></i>Cabeçalho do documento</div>
        <div className="field-row">
          <Field label="Código do documento"><input value={c.codigo} onChange={e => upd("codigo", e.target.value)} placeholder="RIPD-[ÓRGÃO]-[ANO]-001" /></Field>
          <Field label="Versão"><input value={c.versao} onChange={e => upd("versao", e.target.value)} placeholder="1.0" /></Field>
        </div>
        <Field label="Nome da atividade de tratamento"><input value={c.nome} onChange={e => upd("nome", e.target.value)} placeholder="Ex.: Sistema de cadastro de beneficiários do programa X" /></Field>
        <div className="field-row">
          <Field label="Órgão/Entidade controlador"><input value={c.orgao} onChange={e => upd("orgao", e.target.value)} placeholder="Nome completo do órgão" /></Field>
          <Field label="Unidade responsável"><input value={c.unidade} onChange={e => upd("unidade", e.target.value)} placeholder="Secretaria / Diretoria / Coordenação" /></Field>
        </div>
        <Field label="Encarregado (DPO) — nome, e-mail, telefone"><input value={c.encarregado} onChange={e => upd("encarregado", e.target.value)} placeholder="João Silva | joao.silva@orgao.gov.br | (61) 99999-0000" /></Field>
        <Field label="Equipe que elaborou o RIPD (nomes e cargos)"><textarea value={c.equipe} onChange={e => upd("equipe", e.target.value)} placeholder="Ex.: Maria Costa — Analista de TI; Pedro Alves — Assessor Jurídico" /></Field>
        <div className="field-row">
          <Field label="Data de elaboração"><input type="date" value={c.data} onChange={e => upd("data", e.target.value)} /></Field>
          <Field label="Data da próxima revisão"><input type="date" value={c.proxRevisao} onChange={e => upd("proxRevisao", e.target.value)} /></Field>
        </div>
        <Field label="Status">
          <select value={c.status} onChange={e => upd("status", e.target.value)}>
            <option>Em elaboração</option>
            <option>Em análise</option>
            <option>Aprovado</option>
            <option>Publicado</option>
          </select>
        </Field>
      </div>
    </>
  );
}

function StepSec1({ data, setData }) {
  const upd = (k, v) => setData(d => ({ ...d, sec1: { ...d.sec1, [k]: v } }));
  const s = data.sec1;
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 1</div>
        <div className="section-title">Identificação da atividade de tratamento</div>
        <div className="section-sub">Descrição, finalidade e base legal da atividade que motivou este RIPD.</div>
      </div>
      <div className="note">
        <strong>Base legal no setor público:</strong> Consentimento (art. 7º, I) raramente é adequado para órgãos públicos. A base típica é cumprimento de obrigação legal (art. 7º, II) ou execução de políticas públicas (art. 7º, III). O uso equivocado do consentimento cria passivos — o titular pode revogar e paralisar a atividade.
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-building-government" aria-hidden="true"></i>Descrição da atividade</div>
        <Field label="O que o órgão faz com os dados — em linguagem clara"><textarea style={{ minHeight: 100 }} value={s.descricao} onChange={e => upd("descricao", e.target.value)} placeholder="Descreva o programa, sistema ou processo. Qual é o resultado esperado? Quem são os titulares dos dados?" /></Field>
        <Field label="Finalidade legítima e específica"><input value={s.finalidade} onChange={e => upd("finalidade", e.target.value)} placeholder="Para que os dados são usados? Seja específico." /></Field>
        <div className="field-row">
          <Field label="Base legal aplicável">
            <select value={s.baseLegal} onChange={e => upd("baseLegal", e.target.value)}>
              <option value="">Selecionar…</option>
              {BASE_LEGAL_OPTIONS.map(o => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Norma que fundamenta a atividade"><input value={s.norma} onChange={e => upd("norma", e.target.value)} placeholder="Lei/Decreto/Portaria nº ___" /></Field>
        </div>
        <Field label="Justificativa para a necessidade do tratamento"><textarea value={s.justificativa} onChange={e => upd("justificativa", e.target.value)} placeholder="Por que este tratamento é necessário? Registre as alternativas consideradas e descartadas." /></Field>
      </div>
    </>
  );
}

function StepSec2({ data, setData }) {
  const s = data.sec2;
  const updCat = (i, v) => setData(d => { const cats = [...d.sec2.categorias]; cats[i] = { ...cats[i], checked: v }; return { ...d, sec2: { ...d.sec2, categorias: cats } }; });
  const updVolume = v => setData(d => ({ ...d, sec2: { ...d.sec2, volume: v } }));
  const updRet = (i, k, v) => setData(d => { const r = [...d.sec2.retencao]; r[i] = { ...r[i], [k]: v }; return { ...d, sec2: { ...d.sec2, retencao: r } }; });
  const addRet = () => setData(d => ({ ...d, sec2: { ...d.sec2, retencao: [...d.sec2.retencao, { dado: "", prazo: "", fundamento: "", destino: "" }] } }));
  const remRet = i => setData(d => { const r = d.sec2.retencao.filter((_, j) => j !== i); return { ...d, sec2: { ...d.sec2, retencao: r } }; });
  const VOLUMES = ["Até 10.000 titulares", "10.001 a 100.000", "100.001 a 1.000.000", "1.000.001 a 2.000.000", "Acima de 2.000.000 (larga escala — critério ANPD)"];
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 2</div>
        <div className="section-title">Descrição dos dados tratados</div>
        <div className="section-sub">Categorias de dados pessoais, volume de titulares e política de retenção.</div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-database" aria-hidden="true"></i>Categorias de dados pessoais</div>
        {s.categorias.map((c, i) => (
          <div className="checkbox-row" key={i}>
            <input type="checkbox" id={`cat-${i}`} checked={c.checked} onChange={e => updCat(i, e.target.checked)} />
            <div className="checkbox-info">
              <label htmlFor={`cat-${i}`} className="checkbox-label" style={{ cursor: "pointer" }}>
                {c.label}
                {c.sensitive && <span className="badge badge-red">Sensível</span>}
                {c.vulnerable && <span className="badge badge-amber">Grupo vulnerável</span>}
              </label>
              <div className="checkbox-sub">Ex.: {c.examples}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-users" aria-hidden="true"></i>Volume estimado de titulares</div>
        {VOLUMES.map(v => (
          <div key={v} className="checkbox-row" style={{ alignItems: "center" }}>
            <input type="radio" name="volume" checked={s.volume === v} onChange={() => updVolume(v)} />
            <label style={{ fontSize: 13, cursor: "pointer", color: v.includes("larga escala") ? "#A32D2D" : "var(--color-text-primary)" }}>{v}</label>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-clock" aria-hidden="true"></i>Período de retenção dos dados</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Dado</th><th>Prazo de retenção</th><th>Fundamento do prazo</th><th>Destino após o prazo</th><th></th></tr></thead>
            <tbody>
              {s.retencao.map((r, i) => (
                <tr key={i}>
                  <td><input className="td-input" value={r.dado} onChange={e => updRet(i, "dado", e.target.value)} placeholder="Categoria de dado" /></td>
                  <td><input className="td-input" value={r.prazo} onChange={e => updRet(i, "prazo", e.target.value)} placeholder="Ex.: 5 anos" /></td>
                  <td><input className="td-input" value={r.fundamento} onChange={e => updRet(i, "fundamento", e.target.value)} placeholder="Lei, decreto ou política" /></td>
                  <td>
                    <select style={{ fontSize: 13, background: "none", border: "none", width: "100%", fontFamily: "var(--font)" }} value={r.destino} onChange={e => updRet(i, "destino", e.target.value)}>
                      <option value="">Selecionar…</option>
                      <option>Eliminação</option>
                      <option>Anonimização</option>
                      <option>Arquivamento público</option>
                    </select>
                  </td>
                  <td><button className="remove-btn" onClick={() => remRet(i)}><i className="ti ti-trash" aria-hidden="true"></i></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="add-btn" onClick={addRet}><i className="ti ti-plus" aria-hidden="true"></i>Adicionar linha</button>
      </div>
    </>
  );
}

function StepSec3({ data, setData }) {
  const s = data.sec3;
  const updFluxo = (i, k, v) => setData(d => { const f = [...d.sec3.fluxo]; f[i] = { ...f[i], [k]: v }; return { ...d, sec3: { ...d.sec3, fluxo: f } }; });
  const updOp = (i, k, v) => setData(d => { const ops = [...d.sec3.operadores]; ops[i] = { ...ops[i], [k]: v }; return { ...d, sec3: { ...d.sec3, operadores: ops } }; });
  const addOp = () => setData(d => ({ ...d, sec3: { ...d.sec3, operadores: [...d.sec3.operadores, { nome: "", tipo: "", papel: "", instrumento: "", dpa: "" }] } }));
  const remOp = i => setData(d => { const ops = d.sec3.operadores.filter((_, j) => j !== i); return { ...d, sec3: { ...d.sec3, operadores: ops } }; });
  const FASES_ICONS = { "Coleta": "ti-download", "Armazenamento": "ti-database", "Uso/Processamento": "ti-cpu", "Compartilhamento": "ti-share", "Eliminação/Anonimização": "ti-trash" };
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 3</div>
        <div className="section-title">Fluxo do tratamento</div>
        <div className="section-sub">Ciclo de vida completo dos dados: de onde vêm, onde ficam, como são usados e quando são eliminados.</div>
      </div>
      <div className="note">
        <strong>Compartilhamento entre órgãos (art. 26, LGPD):</strong> deve haver finalidade legítima, necessidade e proporcionalidade — não basta que ambos sejam órgãos públicos.
      </div>
      {s.fluxo.map((f, i) => (
        <div className="card" key={i}>
          <div className="card-title"><i className={`ti ${FASES_ICONS[f.fase] || "ti-arrow-right"}`} aria-hidden="true"></i>{f.fase}</div>
          <Field label="Descrição — como ocorre esta fase"><textarea value={f.desc} onChange={e => updFluxo(i, "desc", e.target.value)} placeholder={`Descreva como os dados são ${f.fase.toLowerCase()}`} /></Field>
          <div className="field-row">
            <Field label="Sistema / Ferramenta"><input value={f.sistema} onChange={e => updFluxo(i, "sistema", e.target.value)} placeholder="Nome do sistema ou ferramenta" /></Field>
            <Field label="Localização dos dados"><input value={f.local} onChange={e => updFluxo(i, "local", e.target.value)} placeholder="Datacenter próprio, nuvem, terceiro…" /></Field>
          </div>
        </div>
      ))}
      <div className="card">
        <div className="card-title"><i className="ti ti-building-bank" aria-hidden="true"></i>Operadores de dados envolvidos</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nome do operador</th><th>Tipo</th><th>Papel</th><th>Instrumento contratual</th><th>DPA assinado?</th><th></th></tr></thead>
            <tbody>
              {s.operadores.map((op, i) => (
                <tr key={i}>
                  <td><input className="td-input" value={op.nome} onChange={e => updOp(i, "nome", e.target.value)} placeholder="Razão social" /></td>
                  <td>
                    <select className="td-input" value={op.tipo} onChange={e => updOp(i, "tipo", e.target.value)}>
                      <option value="">—</option>
                      <option>Empresa privada</option>
                      <option>Outro órgão público</option>
                    </select>
                  </td>
                  <td><input className="td-input" value={op.papel} onChange={e => updOp(i, "papel", e.target.value)} placeholder="O que faz com os dados" /></td>
                  <td><input className="td-input" value={op.instrumento} onChange={e => updOp(i, "instrumento", e.target.value)} placeholder="Contrato nº / Convênio nº" /></td>
                  <td>
                    <select className="td-input" value={op.dpa} onChange={e => updOp(i, "dpa", e.target.value)}>
                      <option value="">—</option>
                      <option>Sim</option>
                      <option>Não</option>
                      <option>Pendente</option>
                    </select>
                  </td>
                  <td><button className="remove-btn" onClick={() => remOp(i)}><i className="ti ti-trash" aria-hidden="true"></i></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="add-btn" onClick={addOp}><i className="ti ti-plus" aria-hidden="true"></i>Adicionar operador</button>
      </div>
    </>
  );
}

function StepSec4({ data, setData }) {
  const upd = (i, v) => setData(d => { const r = [...d.sec4.respostas]; r[i] = { ...r[i], resposta: v }; return { ...d, sec4: { respostas: r } }; });
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 4</div>
        <div className="section-title">Necessidade e proporcionalidade</div>
        <div className="section-sub">Avaliação de minimização: o tratamento usa apenas os dados estritamente necessários para a finalidade declarada?</div>
      </div>
      {data.sec4.respostas.map((r, i) => (
        <div className="card" key={i}>
          <div className="card-title" style={{ fontSize: 14, fontWeight: 500 }}>{r.pergunta}</div>
          <Field label="Resposta / justificativa"><textarea value={r.resposta} onChange={e => upd(i, e.target.value)} placeholder="Descreva objetivamente…" /></Field>
        </div>
      ))}
    </>
  );
}

function StepSec5({ data, setData }) {
  const upd = (i, v) => setData(d => { const p = [...d.sec5.principios]; p[i] = { ...p[i], como: v }; return { ...d, sec5: { principios: p } }; });
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 5</div>
        <div className="section-title">Conformidade com os princípios do art. 6º da LGPD</div>
        <div className="section-sub">Para cada um dos 10 princípios, descreva como esta atividade específica os atende.</div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th style={{ width: "40%" }}>Princípio</th><th>Como é atendido nesta atividade</th></tr></thead>
            <tbody>
              {data.sec5.principios.map((p, i) => (
                <tr key={i}>
                  <td style={{ fontSize: 13, fontWeight: 500 }}>{p.principio.split("—")[0]}<br /><span style={{ fontWeight: 400, color: "var(--color-text-secondary)", fontSize: 12 }}>{p.principio.split("—")[1]}</span></td>
                  <td><textarea className="td-textarea" value={p.como} onChange={e => upd(i, e.target.value)} placeholder="Descreva as medidas concretas…" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function StepSec6({ data, setData }) {
  const upd = (i, k, v) => setData(d => { const r = [...d.sec6.direitos]; r[i] = { ...r[i], [k]: v }; return { ...d, sec6: { direitos: r } }; });
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 6</div>
        <div className="section-title">Direitos dos titulares (art. 18, LGPD)</div>
        <div className="section-sub">Como cada direito é exercido no contexto desta atividade de tratamento.</div>
      </div>
      <div className="note">
        <strong>Atenção — eliminação (art. 18, VI):</strong> o direito à eliminação tem limitações quando o tratamento se baseia em obrigação legal ou execução de políticas públicas. Nesse caso, informe o titular o motivo e o fundamento legal para a manutenção.
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th style={{ width: "30%" }}>Direito</th><th>Como é exercido</th><th>Canal disponível</th><th>Prazo de resposta</th></tr></thead>
            <tbody>
              {data.sec6.direitos.map((d, i) => (
                <tr key={i}>
                  <td style={{ fontSize: 13, fontWeight: 500 }}>{d.direito}</td>
                  <td><textarea className="td-textarea" value={d.como} onChange={e => upd(i, "como", e.target.value)} placeholder="Como o titular exerce este direito…" /></td>
                  <td><input className="td-input" value={d.canal} onChange={e => upd(i, "canal", e.target.value)} placeholder="Portal, e-mail, SIC…" /></td>
                  <td><input className="td-input" value={d.prazo} onChange={e => upd(i, "prazo", e.target.value)} placeholder="Ex.: 15 dias úteis" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function StepSec7({ data, setData }) {
  const upd = (i, k, v) => setData(d => { const r = [...d.sec7.riscos]; r[i] = { ...r[i], [k]: v }; return { ...d, sec7: { riscos: r } }; });
  const addRisk = () => setData(d => { const len = d.sec7.riscos.length; return { ...d, sec7: { riscos: [...d.sec7.riscos, { id: `R${String(len + 1).padStart(3, "0")}`, risco: "", prob: 1, impacto: 1, controle: "" }] } }; });
  const remRisk = i => setData(d => ({ ...d, sec7: { riscos: d.sec7.riscos.filter((_, j) => j !== i) } }));
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 7</div>
        <div className="section-title">Identificação e avaliação de riscos</div>
        <div className="section-sub">Metodologia ISO 31000 / ISO 27005. Nível de risco = Probabilidade × Impacto. Escala de 1 (mínimo) a 5 (máximo) em cada dimensão.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
        {[["1–4", "Baixo", "#639922", "#EAF3DE"], ["5–9", "Médio", "#854F0B", "#FAEEDA"], ["10–14", "Alto", "#993C1D", "#FAECE7"], ["15–25", "Crítico", "#791F1F", "#FCEBEB"]].map(([range, label, color, bg]) => (
          <div key={label} style={{ background: bg, borderRadius: "var(--r)", padding: "10px 12px" }}>
            <div style={{ fontFamily: "var(--mono)", fontSize: 18, fontWeight: 500, color }}>{range}</div>
            <div style={{ fontSize: 12, color, fontWeight: 500, marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>
      {data.sec7.riscos.map((r, i) => {
        const lvl = RISK_LEVEL(r.prob, r.impacto);
        return (
          <div className="card" key={i}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--color-text-tertiary)" }}>{r.id}</span>
              <input style={{ flex: 1, fontFamily: "var(--font)", fontSize: 14 }} value={r.risco} onChange={e => upd(i, "risco", e.target.value)} placeholder="Descreva o risco…" />
              <span className="risk-badge" style={{ background: lvl.color }}>{lvl.label}</span>
              <span className="risk-score" style={{ color: lvl.color }}>{r.prob * r.impacto}</span>
              <button className="remove-btn" onClick={() => remRisk(i)}><i className="ti ti-trash" aria-hidden="true"></i></button>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Probabilidade: {r.prob}</label>
                <div className="slider-wrap">
                  <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>1</span>
                  <input type="range" min="1" max="5" step="1" value={r.prob} onChange={e => upd(i, "prob", Number(e.target.value))} />
                  <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>5</span>
                </div>
              </div>
              <div className="field">
                <label>Impacto sobre titulares: {r.impacto}</label>
                <div className="slider-wrap">
                  <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>1</span>
                  <input type="range" min="1" max="5" step="1" value={r.impacto} onChange={e => upd(i, "impacto", Number(e.target.value))} />
                  <span style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>5</span>
                </div>
              </div>
            </div>
            <Field label="Controle existente (se houver)"><input value={r.controle} onChange={e => upd(i, "controle", e.target.value)} placeholder="Descreva controles já em vigor…" /></Field>
          </div>
        );
      })}
      <button className="add-btn" onClick={addRisk}><i className="ti ti-plus" aria-hidden="true"></i>Adicionar risco</button>
    </>
  );
}

const CONTROLES_SUGERIDOS = {
  "Acesso não autorizado por funcionário (insider)": {
    norma: "ISO/IEC 27001:2022 A.5.15, A.8.2 · ABNT NBR ISO 27002 · Res. CD/ANPD nº 1/2021 · LGPD art. 46",
    tecnica: [
      "RBAC — controle de acesso baseado em função (princípio do menor privilégio)",
      "MFA — autenticação multifator em todos os sistemas com dados pessoais",
      "Logs de acesso e auditoria com retenção mínima de 1 ano",
      "SIEM — monitoramento e alertas de comportamento anômalo",
      "Pseudonimização ou mascaramento de dados em ambientes de teste e homologação",
      "Time-out automático de sessão após inatividade",
      "Bloqueio de dispositivos removíveis (pen drives, HD externo) em estações",
    ],
    administrativa: [
      "Termo de Responsabilidade e Sigilo assinado por todos os servidores e terceirizados",
      "Política de Controle de Acesso (POL_04.001) documentada e publicada",
      "Revisão periódica semestral de privilégios de acesso",
      "Processo formal de revogação imediata de acesso no desligamento",
      "Treinamento obrigatório anual em segurança da informação e LGPD",
      "Código de conduta e ética no uso de dados pessoais",
    ],
    organizacional: [
      "Segregação de funções: quem coleta não deve ter acesso irrestrito ao processamento",
      "Comitê de segurança da informação com reuniões trimestrais",
      "Canal interno de denúncia anônima de incidentes (whistleblowing)",
      "Auditoria interna anual dos logs de acesso",
    ],
  },
  "Vazamento de dados por operador/contratado": {
    norma: "LGPD art. 39 (obrigações do operador) · art. 46 · Res. CD/ANPD nº 1/2021 · ISO/IEC 27036",
    tecnica: [
      "Criptografia em trânsito (TLS 1.2+) e em repouso (AES-256) nos dados compartilhados",
      "API Gateway com autenticação OAuth 2.0 / chaves rotativas para integrações",
      "Ambiente segregado para o operador — sem acesso à infraestrutura interna",
      "DLP (Data Loss Prevention) para transferências de dados via e-mail e nuvem",
      "Monitoramento de acesso do operador via logs auditáveis",
    ],
    administrativa: [
      "DPA (Data Processing Agreement) com cláusulas LGPD obrigatórias em todos os contratos",
      "Inventário atualizado de todos os operadores com acesso a dados pessoais",
      "Cláusula de notificação de incidente em até 24h ao controlador",
      "Direito de auditoria previsto em contrato (art. 39, LGPD)",
      "Exigência de conformidade LGPD como critério em editais de licitação",
      "Avaliação de due diligence de segurança antes da contratação",
    ],
    organizacional: [
      "Revisão anual dos contratos com operadores para adequação às novas resoluções da ANPD",
      "Gestor de contrato designado como ponto focal de privacidade",
      "Reunião de alinhamento sobre obrigações LGPD no início de cada contrato",
    ],
  },
  "Violação de dados por ataque externo": {
    norma: "ISO/IEC 27001:2022 A.8.8, A.8.20 · NIST CSF · ABNT NBR ISO 27005 · Res. CD/ANPD nº 1/2021 · LGPD art. 46, 48",
    tecnica: [
      "WAF (Web Application Firewall) em todas as aplicações web com dados pessoais",
      "Firewall de borda com regras de segmentação de rede (DMZ)",
      "Patching e gestão de vulnerabilidades — ciclo máximo de 30 dias para CVEs críticos",
      "Pentest externo anual por empresa especializada",
      "Varredura de vulnerabilidades automatizada semanal (ex.: OpenVAS, Nessus)",
      "Proteção contra SQL injection, XSS e CSRF em todas as aplicações",
      "Backup criptografado com armazenamento offline ou air-gapped",
      "EDR (Endpoint Detection and Response) em todos os endpoints",
    ],
    administrativa: [
      "Plano de Resposta a Incidentes (PRI) documentado e testado anualmente",
      "Procedimento de comunicação à ANPD em até 3 dias úteis (art. 48, LGPD + Res. CD/ANPD nº 1/2021)",
      "Seguro cibernético (recomendado para dados de larga escala)",
      "Política de Segurança da Informação (PSI) publicada e vigente",
    ],
    organizacional: [
      "CSIRT ou ponto focal de resposta a incidentes designado",
      "Exercícios de simulação de incidente (tabletop) semestrais",
      "Integração com CTIR.gov (Centro de Tratamento de Incidentes do Governo Federal)",
    ],
  },
  "Uso dos dados para finalidade diversa da declarada": {
    norma: "LGPD art. 6º I e II (finalidade e adequação) · art. 9º (transparência) · ISO/IEC 29101",
    tecnica: [
      "Controle de finalidade no sistema: campos de dado vinculados ao módulo de uso permitido",
      "Separação lógica de bases de dados por finalidade (evitar cruzamento indevido)",
      "Auditoria de queries: logs de todas as consultas a dados pessoais com justificativa registrada",
      "Data catalog com metadados de finalidade para cada conjunto de dados",
    ],
    administrativa: [
      "Política de Uso Aceitável de Dados com proibição expressa de desvio de finalidade",
      "Aviso de privacidade (privacy notice) informando a finalidade ao titular (art. 9º, LGPD)",
      "Processo formal de avaliação de compatibilidade para novos usos de dados existentes",
      "Treinamento de servidores sobre vinculação entre dado e finalidade declarada",
    ],
    organizacional: [
      "Comitê de ética em dados para aprovar novos casos de uso de dados pessoais existentes",
      "Revisão de RIPD sempre que houver proposta de novo uso para dados já coletados",
    ],
  },
  "Compartilhamento indevido com outro órgão sem base legal": {
    norma: "LGPD art. 26 (setor público) · art. 7º II e III · Guia ANPD para o Poder Público (2023)",
    tecnica: [
      "API de integração interoperável com autenticação e escopo limitado ao dado necessário",
      "Registro automatizado de toda transferência de dados entre sistemas de órgãos distintos",
      "Solução de governança de APIs (API management) com controle de escopo por órgão",
    ],
    administrativa: [
      "Protocolo formal de compartilhamento com verificação obrigatória de base legal (art. 26)",
      "Instrumento jurídico formalizado (convênio, acordo de cooperação ou portaria conjunta)",
      "Checklist pré-compartilhamento: finalidade + necessidade + proporcionalidade + instrumento",
      "Mapeamento de todos os fluxos de dados entre órgãos no inventário de ativos",
    ],
    organizacional: [
      "Parecer jurídico obrigatório para novos compartilhamentos interinstitucionais",
      "Encarregado co-responsável pela aprovação de compartilhamentos de alto impacto",
    ],
  },
  "Discriminação algorítmica em decisão automatizada": {
    norma: "LGPD art. 20 (revisão de decisões automatizadas) · art. 6º IX (não discriminação) · UNESCO Rec. on AI Ethics (2021) · OCDE AI Principles",
    tecnica: [
      "Auditoria de viés algorítmico antes do deploy e periodicamente (ferramentas: Fairlearn, IBM AI Fairness 360)",
      "Explicabilidade do modelo: geração de relatórios de decisão por titular (SHAP, LIME)",
      "Monitoramento contínuo de distribuição dos resultados por grupos demográficos",
      "Versionamento do modelo com rastreabilidade de mudanças",
      "Testes com dados sintéticos representativos de grupos minoritários",
    ],
    administrativa: [
      "Canal de revisão humana de decisões automatizadas (art. 20, LGPD) com prazo definido",
      "Política de IA responsável do órgão com proibição de uso discriminatório",
      "Avaliação de impacto algorítmico antes do uso em produção",
      "Documentação técnica do modelo (model card) arquivada e acessível ao encarregado",
    ],
    organizacional: [
      "Comitê multidisciplinar de revisão de sistemas com IA (jurídico + TI + área-fim)",
      "Auditoria externa do algoritmo para casos de alto impacto social",
    ],
  },
  "Re-identificação de dados anonimizados": {
    norma: "LGPD art. 12 (anonimização) · Res. CD/ANPD nº 2/2022 · ISO/IEC 20889 · NIST SP 800-188",
    tecnica: [
      "Teste formal de re-identificação (k-anonimato, l-diversidade, t-closeness) antes de qualquer publicação",
      "Differential privacy para publicação de estatísticas agregadas",
      "Revisão do conjunto de atributos quasi-identificadores antes da anonimização",
      "Proibição técnica de cruzamento de bases anonimizadas sem avaliação prévia",
    ],
    administrativa: [
      "Procedimento documentado de anonimização com metodologia explícita",
      "Revisão periódica dos dados publicados como abertos à luz de novas técnicas de re-identificação",
      "Avaliação de risco de re-identificação como pré-requisito para dados abertos",
    ],
    organizacional: [
      "Especialista em privacidade técnica (privacy engineering) no fluxo de publicação de dados",
      "Parceria com instituições de pesquisa para testes de re-identificação por terceiros",
    ],
  },
  "Retenção por prazo superior ao necessário": {
    norma: "LGPD art. 15 (término do tratamento) · art. 16 (conservação após o término) · Decreto nº 10.278/2020 · Res. CONARQ",
    tecnica: [
      "Rotina automatizada de expurgo de dados ao atingir o prazo de retenção definido",
      "Alerta automático ao gestor antes do vencimento do prazo (90, 30 e 7 dias)",
      "Data catalog com campo de data de expiração para cada conjunto de dados",
      "Log de eliminação com registro de data, responsável e método",
    ],
    administrativa: [
      "Tabela de temporalidade de dados pessoais aprovada e publicada",
      "Política de retenção e descarte alinhada ao Código de Classificação do órgão (Decreto 10.278/2020)",
      "Processo de revisão anual da tabela de temporalidade",
      "Certificado de eliminação para dados sensíveis ou de grande volume",
    ],
    organizacional: [
      "Responsável designado pela gestão do ciclo de vida dos dados (records manager)",
      "Auditoria semestral de dados com prazo vencido ainda armazenados",
    ],
  },
  "Indisponibilidade dos dados": {
    norma: "ISO/IEC 27001:2022 A.8.13, A.8.14 · ABNT NBR ISO 22301 · IN SGD/ME nº 1/2019 (SGSI Federal)",
    tecnica: [
      "Backup automatizado diário com teste de restauração mensal",
      "Redundância de infraestrutura (failover) para sistemas críticos com dados pessoais",
      "RTO e RPO definidos e documentados por sistema",
      "Monitoramento de disponibilidade 24/7 com alertas (uptime monitoring)",
      "Plano de recuperação de desastre (DRP) testado anualmente",
    ],
    administrativa: [
      "Plano de Continuidade de Negócios (PCN) ou PTIC com cobertura dos sistemas de dados pessoais",
      "SLA de disponibilidade contratado com operadores de nuvem/datacenter",
      "Classificação de criticidade dos sistemas para priorização em incidentes",
    ],
    organizacional: [
      "Gestor de continuidade de negócios designado",
      "Exercício de recuperação de desastre (tabletop ou simulação real) anual",
    ],
  },
  "Exposição de dados de grupos vulneráveis": {
    norma: "LGPD art. 14 (crianças e adolescentes) · ECA art. 17 · Estatuto do Idoso art. 2º · Res. CD/ANPD nº 2/2022 · Marco Legal da IA (PL em tramitação)",
    tecnica: [
      "Controle de acesso reforçado (need-to-know estrito) para campos de grupos vulneráveis",
      "Mascaramento automático de dados de menores e idosos em relatórios e extratos",
      "Separação lógica de dados de grupos vulneráveis em tabelas com permissões específicas",
      "Auditoria de acesso diferenciada para registros de menores e idosos",
    ],
    administrativa: [
      "Política específica de proteção de dados de grupos vulneráveis",
      "Treinamento dedicado para servidores que operam dados de crianças, adolescentes e idosos",
      "Avaliação de interesse superior da criança em toda decisão sobre dados de menores (art. 14, LGPD)",
      "Canal de atendimento acessível para exercício de direitos por representantes legais",
    ],
    organizacional: [
      "Encarregado com papel ativo na revisão de atividades que envolvam grupos vulneráveis",
      "Consulta às áreas de assistência social e proteção social no desenho de atividades que tratem dados desses grupos",
    ],
  },
};

function SugestoesPainel({ risco, campo, onSelect }) {
  const [open, setOpen] = useState(false);
  const chave = Object.keys(CONTROLES_SUGERIDOS).find(k => risco && risco.toLowerCase().includes(k.toLowerCase().split(" ").slice(0, 3).join(" ").toLowerCase()));
  const dados = chave ? CONTROLES_SUGERIDOS[chave] : null;
  const lista = dados ? dados[campo] : null;
  if (!lista || lista.length === 0) return null;
  return (
    <div style={{ marginTop: 4 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ fontFamily: "var(--font)", fontSize: 12, color: "var(--brand)", background: "var(--brand-light)", border: "none", borderRadius: "var(--r)", padding: "3px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}
      >
        <i className={`ti ${open ? "ti-chevron-up" : "ti-bulb"}`} style={{ fontSize: 14 }} aria-hidden="true"></i>
        {open ? "Ocultar sugestões" : `Ver sugestões (${lista.length})`}
        {dados?.norma && !open && <span style={{ color: "#378ADD", opacity: 0.7, marginLeft: 4 }}>· {dados.norma.split("·")[0].trim()}</span>}
      </button>
      {open && (
        <div style={{ marginTop: 6, border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--r)", overflow: "hidden" }}>
          {dados?.norma && (
            <div style={{ padding: "6px 10px", background: "#E6F1FB", fontSize: 11, color: "#185FA5", borderBottom: "0.5px solid var(--color-border-secondary)" }}>
              <i className="ti ti-book-2" style={{ fontSize: 13, marginRight: 4 }} aria-hidden="true"></i>
              <strong>Norma de referência:</strong> {dados.norma}
            </div>
          )}
          {lista.map((s, i) => (
            <div
              key={i}
              onClick={() => { onSelect(s); setOpen(false); }}
              style={{ padding: "8px 12px", fontSize: 12.5, borderBottom: i < lista.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 8, background: "var(--color-background-primary)" }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--color-background-secondary)"}
              onMouseLeave={e => e.currentTarget.style.background = "var(--color-background-primary)"}
            >
              <i className="ti ti-plus" style={{ fontSize: 14, color: "var(--brand)", flexShrink: 0, marginTop: 1 }} aria-hidden="true"></i>
              <span style={{ color: "var(--color-text-primary)", lineHeight: 1.5 }}>{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StepSec8({ data, setData }) {
  const upd = (i, k, v) => setData(d => { const s = [...d.sec8.salvaguardas]; s[i] = { ...s[i], [k]: v }; return { ...d, sec8: { salvaguardas: s } }; });
  const append = (i, k, v) => setData(d => {
    const s = [...d.sec8.salvaguardas];
    const prev = s[i][k];
    s[i] = { ...s[i], [k]: prev ? `${prev}\n• ${v}` : `• ${v}` };
    return { ...d, sec8: { salvaguardas: s } };
  });
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 8</div>
        <div className="section-title">Salvaguardas e medidas de mitigação</div>
        <div className="section-sub">Para cada risco, descreva os controles. Clique em "Ver sugestões" para inserir controles baseados em normas (ISO 27001, LGPD, ABNT) e boas práticas de mercado.</div>
      </div>
      {data.sec8.salvaguardas.map((s, i) => {
        const risco = data.sec7.riscos[i];
        if (!risco) return null;
        const nomeRisco = risco.risco || "";
        return (
          <div className="card" key={i}>
            <div className="card-title">
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--color-text-tertiary)" }}>{s.id}</span>
              <span style={{ flex: 1, fontWeight: 500, fontSize: 13 }}>{nomeRisco || "(risco não nomeado)"}</span>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Medida técnica</label>
                <textarea value={s.tecnica} onChange={e => upd(i, "tecnica", e.target.value)} placeholder="Descreva ou selecione sugestões abaixo…" />
                <SugestoesPainel risco={nomeRisco} campo="tecnica" onSelect={v => append(i, "tecnica", v)} />
              </div>
              <div className="field">
                <label>Medida administrativa</label>
                <textarea value={s.administrativa} onChange={e => upd(i, "administrativa", e.target.value)} placeholder="Descreva ou selecione sugestões abaixo…" />
                <SugestoesPainel risco={nomeRisco} campo="administrativa" onSelect={v => append(i, "administrativa", v)} />
              </div>
            </div>
            <div className="field-row-3">
              <div className="field">
                <label>Medida organizacional</label>
                <textarea value={s.organizacional} onChange={e => upd(i, "organizacional", e.target.value)} placeholder="Descreva ou selecione sugestões abaixo…" />
                <SugestoesPainel risco={nomeRisco} campo="organizacional" onSelect={v => append(i, "organizacional", v)} />
              </div>
              <Field label="Responsável"><input value={s.responsavel} onChange={e => upd(i, "responsavel", e.target.value)} placeholder="Cargo ou unidade" /></Field>
              <Field label="Prazo de implantação"><input value={s.prazo} onChange={e => upd(i, "prazo", e.target.value)} placeholder="DD/MM/AAAA ou imediato" /></Field>
            </div>
            <Field label="Risco residual esperado após o controle"><input value={s.residual} onChange={e => upd(i, "residual", e.target.value)} placeholder="Ex.: Médio (3×2=6) — aceitável" /></Field>
          </div>
        );
      })}
    </>
  );
}

function StepSec9({ data, setData }) {
  const upd = v => setData(d => ({ ...d, sec9: { parecer: v } }));
  const riscos = data.sec7.riscos;
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 9</div>
        <div className="section-title">Risco residual</div>
        <div className="section-sub">Após todas as mitigações, qual é o risco remanescente? É aceitável?</div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-chart-bar" aria-hidden="true"></i>Resumo dos riscos identificados</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Risco</th><th>Nível original</th><th>Risco residual declarado</th><th>Aceitável?</th></tr></thead>
            <tbody>
              {riscos.map((r, i) => {
                const lvl = RISK_LEVEL(r.prob, r.impacto);
                const salv = data.sec8.salvaguardas[i];
                return (
                  <tr key={i}>
                    <td style={{ fontFamily: "var(--mono)", fontSize: 12 }}>{r.id}</td>
                    <td style={{ fontSize: 13 }}>{r.risco || "—"}</td>
                    <td><span className="risk-badge" style={{ background: lvl.color }}>{lvl.label} ({r.prob * r.impacto})</span></td>
                    <td style={{ fontSize: 12 }}>{salv?.residual || "—"}</td>
                    <td>
                      <select style={{ fontSize: 12, background: "none", border: "none", fontFamily: "var(--font)" }}>
                        <option>—</option>
                        <option>Sim</option>
                        <option>Não</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-file-analytics" aria-hidden="true"></i>Parecer sobre aceitabilidade do risco residual global</div>
        <Field label="Parecer técnico (a ser assinado pelo encarregado)">
          <textarea style={{ minHeight: 120 }} value={data.sec9.parecer} onChange={e => upd(e.target.value)} placeholder="O risco residual global desta atividade de tratamento é considerado… porque… As salvaguardas implementadas são suficientes para…" />
        </Field>
      </div>
    </>
  );
}

function StepSec10({ data, setData }) {
  const upd = (i, k, v) => setData(d => { const c = [...d.sec10.consultas]; c[i] = { ...c[i], [k]: v }; return { ...d, sec10: { consultas: c } }; });
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 10</div>
        <div className="section-title">Consultas realizadas</div>
        <div className="section-sub">Registro das partes consultadas durante a elaboração deste RIPD.</div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Parte consultada</th><th>Data</th><th>Contribuição / Parecer</th><th>Documento de referência</th></tr></thead>
            <tbody>
              {data.sec10.consultas.map((c, i) => (
                <tr key={i}>
                  <td style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap" }}>{c.parte}</td>
                  <td><input className="td-input" type="date" value={c.data} onChange={e => upd(i, "data", e.target.value)} /></td>
                  <td><textarea className="td-textarea" value={c.contribuicao} onChange={e => upd(i, "contribuicao", e.target.value)} placeholder="Resumo do parecer ou contribuição…" /></td>
                  <td><input className="td-input" value={c.documento} onChange={e => upd(i, "documento", e.target.value)} placeholder="Memorando, ata, e-mail nº…" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function StepSec11({ data, setData }) {
  const s = data.sec11;
  const upd = (k, v) => setData(d => ({ ...d, sec11: { ...d.sec11, [k]: v } }));
  const updMod = (i, k, v) => setData(d => { const m = [...d.sec11.modificacoes]; m[i] = { ...m[i], [k]: v }; return { ...d, sec11: { ...d.sec11, modificacoes: m } }; });
  const addMod = () => setData(d => ({ ...d, sec11: { ...d.sec11, modificacoes: [...d.sec11.modificacoes, { modificacao: "", responsavel: "", prazo: "" }] } }));
  const DECISOES = [
    { id: "prosseguir", title: "Prosseguir conforme planejado", sub: "A atividade de tratamento está em conformidade com a LGPD nas condições atuais." },
    { id: "modificacoes", title: "Prosseguir com modificações", sub: "São necessárias alterações antes do início ou continuação do tratamento." },
    { id: "nao-prosseguir", title: "Não prosseguir", sub: "A atividade de tratamento não é compatível com a LGPD nas condições atuais." },
    { id: "consultar-anpd", title: "Consultar a ANPD previamente (art. 38, §único)", sub: "Recomendado para riscos críticos ou inovação tecnológica sem precedente regulatório." },
  ];
  return (
    <>
      <div className="section-header">
        <div className="section-tag">SEÇÃO 11</div>
        <div className="section-title">Decisão final e aprovação</div>
        <div className="section-sub">Com base na análise realizada, qual é a decisão do órgão sobre esta atividade de tratamento?</div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-gavel" aria-hidden="true"></i>Decisão</div>
        {DECISOES.map(d => (
          <div key={d.id} className={`decision-opt${s.decisao === d.id ? " selected" : ""}`} onClick={() => upd("decisao", d.id)}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${s.decisao === d.id ? "var(--brand)" : "var(--color-border-secondary)"}`, background: s.decisao === d.id ? "var(--brand)" : "transparent", flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="decision-opt-title">{d.title}</div>
              <div className="decision-opt-sub">{d.sub}</div>
            </div>
          </div>
        ))}
      </div>
      {s.decisao === "modificacoes" && (
        <div className="card">
          <div className="card-title"><i className="ti ti-pencil" aria-hidden="true"></i>Modificações necessárias</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Modificação</th><th>Responsável</th><th>Prazo</th></tr></thead>
              <tbody>
                {s.modificacoes.map((m, i) => (
                  <tr key={i}>
                    <td><input className="td-input" value={m.modificacao} onChange={e => updMod(i, "modificacao", e.target.value)} placeholder="Descreva a modificação…" /></td>
                    <td><input className="td-input" value={m.responsavel} onChange={e => updMod(i, "responsavel", e.target.value)} placeholder="Cargo ou unidade" /></td>
                    <td><input className="td-input" value={m.prazo} onChange={e => updMod(i, "prazo", e.target.value)} placeholder="DD/MM/AAAA" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="add-btn" onClick={addMod}><i className="ti ti-plus" aria-hidden="true"></i>Adicionar linha</button>
        </div>
      )}
      <div className="card">
        <div className="card-title"><i className="ti ti-signature" aria-hidden="true"></i>Aprovação</div>
        <div className="field-row">
          <Field label="Aprovado por (encarregado)"><input value={s.aprovador} onChange={e => upd("aprovador", e.target.value)} placeholder="Nome completo do encarregado" /></Field>
          <Field label="Data de aprovação"><input type="date" value={s.dataAprovacao} onChange={e => upd("dataAprovacao", e.target.value)} /></Field>
        </div>
        <div className="note" style={{ marginBottom: 0 }}>
          A aprovação do encarregado não isenta o controlador de responsabilidade — documenta que o risco foi avaliado com o processo adequado.
        </div>
      </div>
      <div className="card">
        <div className="card-title"><i className="ti ti-world" aria-hidden="true"></i>Publicação e transparência ativa (art. 32, LGPD)</div>
        <div className="field-row">
          <Field label="URL de publicação"><input value={s.publicacaoUrl} onChange={e => upd("publicacaoUrl", e.target.value)} placeholder="https://orgao.gov.br/lgpd/ripd/..." /></Field>
          <Field label="Data de publicação"><input type="date" value={s.publicacaoData} onChange={e => upd("publicacaoData", e.target.value)} /></Field>
        </div>
        <Field label="Partes suprimidas da versão pública (indicar seções)"><input value={s.partesSup} onChange={e => upd("partesSup", e.target.value)} placeholder="Ex.: Seção 8, subseção técnica — detalhes de arquitetura de segurança" /></Field>
        <Field label="Fundamento para supressão (artigo da LAI)"><input value={s.fundSup} onChange={e => upd("fundSup", e.target.value)} placeholder="Art. ___ da Lei nº 12.527/2011 (LAI)" /></Field>
      </div>
    </>
  );
}

function generateMarkdown(data) {
  const d = data;
  const c = d.cabecalho;
  const s1 = d.sec1;
  const s2 = d.sec2;
  const s7 = d.sec7;

  const rl = (p, i) => {
    const n = p * i;
    if (n <= 4) return `Baixo (${n})`;
    if (n <= 9) return `Médio (${n})`;
    if (n <= 14) return `Alto (${n})`;
    return `Crítico (${n})`;
  };

  return `# RIPD — Relatório de Impacto à Proteção de Dados Pessoais

**Código:** ${c.codigo || "—"}  
**Versão:** ${c.versao}  
**Status:** ${c.status}  
**Data de elaboração:** ${c.data || "—"}  
**Próxima revisão:** ${c.proxRevisao || "—"}

---

## Identificação

| Campo | Valor |
|---|---|
| Nome da atividade | ${c.nome || "—"} |
| Órgão/Entidade controlador | ${c.orgao || "—"} |
| Unidade responsável | ${c.unidade || "—"} |
| Encarregado (DPO) | ${c.encarregado || "—"} |
| Equipe elaboradora | ${c.equipe || "—"} |

---

## Seção 1 — Atividade de tratamento

**Descrição:**  
${s1.descricao || "—"}

**Finalidade:** ${s1.finalidade || "—"}  
**Base legal:** ${s1.baseLegal || "—"}  
**Norma:** ${s1.norma || "—"}

**Justificativa:**  
${s1.justificativa || "—"}

---

## Seção 2 — Dados tratados

**Categorias:**  
${s2.categorias.filter(c => c.checked).map(c => `- ${c.label}${c.sensitive ? " *(Sensível)*" : ""}${c.vulnerable ? " *(Grupo vulnerável)*" : ""}`).join("\n") || "Nenhuma categoria selecionada."}

**Volume:** ${s2.volume || "—"}

**Retenção:**

| Dado | Prazo | Fundamento | Destino |
|---|---|---|---|
${s2.retencao.map(r => `| ${r.dado || "—"} | ${r.prazo || "—"} | ${r.fundamento || "—"} | ${r.destino || "—"} |`).join("\n")}

---

## Seção 3 — Fluxo do tratamento

${d.sec3.fluxo.map(f => `**${f.fase}:** ${f.desc || "—"}  \nSistema: ${f.sistema || "—"} | Local: ${f.local || "—"}`).join("\n\n")}

---

## Seção 4 — Necessidade e proporcionalidade

${d.sec4.respostas.map(r => `**${r.pergunta}**  \n${r.resposta || "—"}`).join("\n\n")}

---

## Seção 5 — Conformidade com os princípios

| Princípio | Como é atendido |
|---|---|
${d.sec5.principios.map(p => `| ${p.principio.split("—")[0].trim()} | ${p.como || "—"} |`).join("\n")}

---

## Seção 6 — Direitos dos titulares

| Direito | Como é exercido | Canal | Prazo |
|---|---|---|---|
${d.sec6.direitos.map(r => `| ${r.direito} | ${r.como || "—"} | ${r.canal || "—"} | ${r.prazo || "—"} |`).join("\n")}

---

## Seção 7 — Riscos identificados

| ID | Risco | Probabilidade | Impacto | Nível |
|---|---|---|---|---|
${s7.riscos.map(r => `| ${r.id} | ${r.risco || "—"} | ${r.prob} | ${r.impacto} | ${rl(r.prob, r.impacto)} |`).join("\n")}

---

## Seção 8 — Salvaguardas

${d.sec8.salvaguardas.map((s, i) => {
  const r = s7.riscos[i];
  return `### ${s.id} — ${r?.risco || "—"}

- **Técnica:** ${s.tecnica || "—"}
- **Administrativa:** ${s.administrativa || "—"}
- **Organizacional:** ${s.organizacional || "—"}
- **Responsável:** ${s.responsavel || "—"} | **Prazo:** ${s.prazo || "—"}
- **Risco residual:** ${s.residual || "—"}`;
}).join("\n\n")}

---

## Seção 9 — Risco residual

${d.sec9.parecer || "—"}

---

## Seção 10 — Consultas

| Parte | Data | Contribuição | Documento |
|---|---|---|---|
${d.sec10.consultas.map(c => `| ${c.parte} | ${c.data || "—"} | ${c.contribuicao || "—"} | ${c.documento || "—"} |`).join("\n")}

---

## Seção 11 — Decisão e aprovação

**Decisão:** ${d.sec11.decisao || "—"}  
**Aprovado por:** ${d.sec11.aprovador || "—"}  
**Data de aprovação:** ${d.sec11.dataAprovacao || "—"}

**Publicação (art. 32, LGPD):**  
URL: ${d.sec11.publicacaoUrl || "—"}  
Data: ${d.sec11.publicacaoData || "—"}

---

*Gerado pelo Sistema RIPD — Setor Público | LGPD Art. 38 | Res. CD/ANPD nº 2/2022*
`;
}

export default function RIPDApp({ ripdId, initialData, onSave, onBack, isSaving, lastSaved }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(() => initialData || initRipd());

  const progress = Math.round(((step + 1) / STEPS.length) * 100);

  const exportMarkdown = useCallback(() => {
    const md = generateMarkdown(data);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RIPD_${data.cabecalho.codigo || "rascunho"}_${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const STEP_COMPONENTS = [
    <StepCabecalho data={data} setData={setData} />,
    <StepSec1 data={data} setData={setData} />,
    <StepSec2 data={data} setData={setData} />,
    <StepSec3 data={data} setData={setData} />,
    <StepSec4 data={data} setData={setData} />,
    <StepSec5 data={data} setData={setData} />,
    <StepSec6 data={data} setData={setData} />,
    <StepSec7 data={data} setData={setData} />,
    <StepSec8 data={data} setData={setData} />,
    <StepSec9 data={data} setData={setData} />,
    <StepSec10 data={data} setData={setData} />,
    <StepSec11 data={data} setData={setData} />,
  ];

  return (
    <>
      <style>{css}</style>
      <h2 className="sr-only">Sistema de preenchimento do RIPD — Relatório de Impacto à Proteção de Dados Pessoais para o setor público, conforme LGPD art. 38.</h2>
      <div className="app">
        <nav className="sidebar" aria-label="Seções do RIPD">
          <div className="sidebar-title">RIPD · Setor Público</div>
          {STEPS.map((s, i) => (
            <button key={s.id} className={`step-btn${step === i ? " active" : ""}`} onClick={() => setStep(i)}>
              <i className={`ti ${s.icon}`} aria-hidden="true"></i>
              {s.label}
              <span className="step-num">{i === 0 ? "0" : i}</span>
            </button>
          ))}
        </nav>
        <main className="main">
          <div className="progress-bar-wrap" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>
          {STEP_COMPONENTS[step]}
          <div className="nav-bar">
            <div style={{ display: "flex", gap: 8 }}>
              {onBack && (
                <button className="btn-secondary" onClick={onBack}>
                  <i className="ti ti-layout-list" aria-hidden="true"></i>Meus RIPDs
                </button>
              )}
              {step > 0 && (
                <button className="btn-secondary" onClick={() => setStep(s => s - 1)}>
                  <i className="ti ti-arrow-left" aria-hidden="true"></i>Anterior
                </button>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {lastSaved && !isSaving && (
                <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "var(--text-tertiary)" }}>
                  <i className="ti ti-check" style={{ fontSize: 13, color: "#3B6D11", marginRight: 3 }} aria-hidden="true"></i>
                  Salvo às {lastSaved.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
              {onSave && (
                <button
                  className="btn-primary"
                  onClick={() => onSave(data)}
                  disabled={isSaving}
                  style={{ opacity: isSaving ? 0.7 : 1 }}
                >
                  <i className={`ti ${isSaving ? "ti-loader-2" : "ti-device-floppy"}`} aria-hidden="true"></i>
                  {isSaving ? "Salvando…" : "Salvar"}
                </button>
              )}
              <button className="btn-export" onClick={exportMarkdown}>
                <i className="ti ti-download" aria-hidden="true"></i>Exportar .md
              </button>
              {step < STEPS.length - 1 && (
                <button className="btn-primary" onClick={() => setStep(s => s + 1)}>
                  Próxima<i className="ti ti-arrow-right" aria-hidden="true"></i>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
