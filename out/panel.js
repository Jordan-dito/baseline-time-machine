"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.openTimeMachine = openTimeMachine;
const vscode = __importStar(require("vscode"));
const data_1 = require("./data");
function badge(label, cls) {
    return `<span class="badge ${cls}">${label}</span>`;
}
function openTimeMachine(context, currentYear, onYearChange) {
    const panel = vscode.window.createWebviewPanel('baselineTimeMachine', 'Baseline Time Machine 🌐', vscode.ViewColumn.Beside, { enableScripts: true });
    // Inicializar datos mock inmediatamente
    (0, data_1.initializeWithMockData)();
    const features = (0, data_1.getAllFeaturesSync)();
    const data = JSON.stringify(features);
    panel.webview.html = /* html */ `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <style>
      :root {
        --bg:#0f1115; --card:#161a22; --muted:#9aa4b2; --text:#e6eaf2;
        --ok:#2ecc71; --partial:#f1c40f; --no:#e74c3c; --accent:#7c5cff;
      }
      body {margin:0;background:var(--bg);color:var(--text);font-family:sans-serif;padding:16px;}
      h2{margin-top:0}
      input[type="range"]{width:200px;}
      .badge{font-size:12px;border-radius:999px;padding:2px 8px;border:1px solid #2a2f3a;}
      .ok{background:rgba(46,204,113,.15);color:#c9f7dd;}
      .partial{background:rgba(241,196,15,.15);color:#ffe9a6;}
      .no{background:rgba(231,76,60,.15);color:#ffb1a8;}
      .card{background:#161a22;border:1px solid #2a2f3a;border-radius:12px;padding:10px;margin-top:16px;}
      .search{width:100%;padding:6px;border-radius:6px;border:1px solid #2a2f3a;background:#0f131a;color:var(--text);}
      table{width:100%;border-collapse:collapse;margin-top:12px;}
      th,td{padding:8px;border-bottom:1px solid #2a2f3a;}
      .stats{display:flex;gap:16px;margin-top:10px;}
      .stat{background:#11151c;padding:10px 14px;border-radius:8px;}
      .btn{background:var(--accent);color:#fff;padding:6px 12px;border:none;border-radius:8px;margin-top:10px;cursor:pointer;}
    </style>
  </head>
  <body>
    <h2>🌐 Baseline Time Machine</h2>
    <p>Simulate web compatibility by year and export results.</p>
    <label>Year: <b id="y">${currentYear}</b></label>
    <input id="year" type="range" min="2023" max="2025" step="1" value="${currentYear}" />
    <input id="q" class="search" placeholder="Search feature..." />
    <div class="stats">
      <div class="stat">Total: <b id="s-total">0</b></div>
      <div class="stat ok">OK: <b id="s-ok">0</b></div>
      <div class="stat no">Not OK: <b id="s-bad">0</b></div>
    </div>
    <button id="export" class="btn">Export CSV</button>
    <div class="card">
      <table>
        <thead><tr><th>Feature</th><th>Status</th><th>Since</th></tr></thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
    <script>
      const vscode = acquireVsCodeApi();
      const all = ${data};
      
      // Debug: mostrar datos que llegan
      console.log('Total features loaded:', all.length);
      const withMockData = all.filter(f => f.baseline && (f.baseline.since || f.baseline.status));
      console.log('Features with baseline data:', withMockData.length);
      console.log('Sample features:', withMockData.slice(0, 5));
      
      const rows = document.getElementById('rows');
      const sTotal = document.getElementById('s-total');
      const sOk = document.getElementById('s-ok');
      const sBad = document.getElementById('s-bad');
      const yLabel = document.getElementById('y');
      const yearEl = document.getElementById('year');
      const q = document.getElementById('q');

      function compute(f, year){
        const b=f.baseline||{};
        const since=b.since?parseInt(b.since,10):undefined;
        const status=b.status;
        let ok=false;
        if(Number.isFinite(since)) ok=since<=year;
        else ok=status==='high'||status==='low';
        return{ok,since,status};
      }

      function render(){
        const year=parseInt(yearEl.value,10);
        yLabel.textContent=year;
        const term=q.value.trim().toLowerCase();
        rows.innerHTML='';
        
        // Filtrar features
        const filtered = term ? all.filter(f => 
          f.name.toLowerCase().includes(term) || f.id.includes(term)
        ) : all;
        
        let total=0,oks=0,bads=0;
        
        for(const f of filtered.slice(0,150)){
          const s=compute(f,year);
          total++; if(s.ok)oks++; else bads++;
          const cls=s.ok?'ok':(s.status?'partial':'no');
          rows.insertAdjacentHTML('beforeend',\`<tr><td>\${f.name}</td><td class="\${cls}">\${s.ok?'OK':(s.status?'Partial':'No')}</td><td>\${s.since??'-'}</td></tr>\`);
        }
        sTotal.textContent=total; sOk.textContent=oks; sBad.textContent=bads;
        vscode.postMessage({type:'setYear',year});
      }

      yearEl.addEventListener('input',render);
      q.addEventListener('input',render);
      document.getElementById('export').addEventListener('click',()=>{
        const year=parseInt(yearEl.value,10);
        vscode.postMessage({type:'exportCsv',year,q:q.value});
      });
      render();
    </script>
  </body>
  </html>`;
    // ✅ Manejo de mensajes del panel → backend (extensión)
    panel.webview.onDidReceiveMessage(async (message) => {
        // Cambio de año
        if (message?.type === 'setYear') {
            onYearChange(message.year);
        }
        // Exportar CSV
        if (message?.type === 'exportCsv') {
            const year = message.year;
            const query = message.q || '';
            const uri = await vscode.window.showSaveDialog({
                filters: { CSV: ['csv'] },
                defaultUri: vscode.Uri.file(`baseline-${year}.csv`)
            });
            if (!uri)
                return;
            const allFeatures = (0, data_1.getAllFeaturesSync)();
            const filteredFeatures = query
                ? allFeatures.filter(f => f.name.toLowerCase().includes(query.toLowerCase()) ||
                    f.id.includes(query.toLowerCase()))
                : allFeatures;
            const rows = filteredFeatures.map(f => {
                const b = f.baseline || {};
                const status = b.status;
                const sinceNum = b.since !== undefined ? parseInt(String(b.since), 10) : Number.NaN;
                const ok = Number.isFinite(sinceNum)
                    ? sinceNum <= year
                    : (status === 'high' || status === 'low');
                const state = ok ? 'OK' : (status ? 'Partial' : 'No');
                const sinceOut = Number.isFinite(sinceNum) ? String(sinceNum) : '';
                return `"${f.name.replace(/"/g, '""')}",${state},${sinceOut}`;
            });
            const csv = `Feature,Baseline,Since\n` + rows.join('\n');
            await vscode.workspace.fs.writeFile(uri, Buffer.from(csv, 'utf8'));
            vscode.window.showInformationMessage(`CSV exported for ${year}.`);
        }
    }, undefined, context.subscriptions);
}
