import * as vscode from 'vscode';
import { openTimeMachine } from './panel';
import { getAllFeatures, getAllFeaturesSync, isBaselineForYearSync, initializeWithMockData } from './data';

let targetYear = 2025;

export function activate(ctx: vscode.ExtensionContext) {
  const diags = vscode.languages.createDiagnosticCollection('baseline');
  ctx.subscriptions.push(diags);

  // Inicializar datos mock inmediatamente
  initializeWithMockData();

  const LANGS = new Set(['javascript', 'typescript', 'javascriptreact', 'typescriptreact']);

  const scan = (doc: vscode.TextDocument) => {
    if (!LANGS.has(doc.languageId)) return;
    const text = doc.getText();
    const out: vscode.Diagnostic[] = [];

    // Obtener todas las features usando la nueva capa de datos
    const features = getAllFeaturesSync();

    for (const feature of features) {
      // Crear patrones de búsqueda más flexibles
      const nameKey = feature.name.toLowerCase();
      const patterns = [
        nameKey,
        nameKey.replace(/\s+api\b/, ''),
        nameKey.replace(/\s+/g, ''),
        feature.id
      ].filter(Boolean);

      for (const pattern of patterns) {
        const re = new RegExp(`\\b${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
        let m: RegExpExecArray | null;
        while ((m = re.exec(text))) {
          // Verificar si es Baseline para el año objetivo
          const isBaseline = isBaselineForYearSync(feature.id, targetYear);

          if (!isBaseline) {
            const start = doc.positionAt(m.index);
            const end = doc.positionAt(m.index + m[0].length);
            
            let message = `"${feature.name}" is NOT Baseline for ${targetYear}.`;
            if (feature.baseline?.since) {
              message += ` (Baseline since ${feature.baseline.since})`;
            }
            
            const d = new vscode.Diagnostic(
              new vscode.Range(start, end),
              message,
              vscode.DiagnosticSeverity.Warning
            );
            d.source = 'Baseline';
            out.push(d);
          }
        }
      }
    }
    
    diags.set(doc.uri, out);
  };

  const rescanAll = () => {
    for (const ed of vscode.window.visibleTextEditors) scan(ed.document);
  };

  ctx.subscriptions.push(vscode.workspace.onDidOpenTextDocument(scan));
  ctx.subscriptions.push(vscode.workspace.onDidChangeTextDocument(e => scan(e.document)));
  ctx.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(ed => { if (ed) scan(ed.document); }));

  if (vscode.window.activeTextEditor) scan(vscode.window.activeTextEditor.document);

  // Hover info
  ctx.subscriptions.push(
    vscode.languages.registerHoverProvider([...LANGS], {
      provideHover(doc, pos) {
        const word = doc.getText(doc.getWordRangeAtPosition(pos));
        if (!word) return;
        
        const features = getAllFeaturesSync();
        const wordLower = word.toLowerCase();
        
        // Buscar feature por nombre o ID
        const feature = features.find(f => 
          f.name.toLowerCase().includes(wordLower) || 
          f.id.includes(wordLower) ||
          wordLower.includes(f.id)
        );
        
        if (!feature || !feature.baseline) return;
        
        const { since, status } = feature.baseline;
        const isBaselineToday = status === 'high' || status === 'low';
        const isBaselineForTarget = isBaselineForYearSync(feature.id, targetYear);
        
        const md = new vscode.MarkdownString();
        md.isTrusted = true;
        md.appendMarkdown(`**${feature.name}**  \n`);
        md.appendMarkdown(`Baseline today: ${isBaselineToday ? '✅ Yes' : '❌ No'}${since ? ` (since **${since}**)` : ''}\n\n`);
        md.appendMarkdown(`Target year **${targetYear}**: ${isBaselineForTarget ? '✅ Yes' : '❌ No'}`);
        
        return new vscode.Hover(md);
      }
    })
  );

  // Report JSON
  ctx.subscriptions.push(
    vscode.commands.registerCommand('baseline.generateReport', async () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return vscode.window.showWarningMessage('Open a JS/TS file to generate a report.');
      const doc = ed.document;
      const diag = diags.get(doc.uri) || [];
      const payload = { file: doc.uri.fsPath, targetYear, findings: diag.length, generatedAt: new Date().toISOString() };
      const uri = await vscode.window.showSaveDialog({ filters: { JSON: ['json'] }, defaultUri: vscode.Uri.file('baseline-report.json') });
      if (!uri) return;
      await vscode.workspace.fs.writeFile(uri, Buffer.from(JSON.stringify(payload, null, 2), 'utf8'));
      vscode.window.showInformationMessage(`JSON report saved (${diag.length} findings).`);
    })
  );

  // Panel Time Machine
  ctx.subscriptions.push(
    vscode.commands.registerCommand('baseline.openTimeMachine', () => {
      openTimeMachine(ctx, targetYear, (y: number) => { targetYear = y; rescanAll(); });
    })
  );

  // Export HTML (bonito)
  ctx.subscriptions.push(
    vscode.commands.registerCommand('baseline.exportHtmlReport', async () => {
      const ed = vscode.window.activeTextEditor;
      if (!ed) return vscode.window.showWarningMessage('Open a file first.');
      const doc = ed.document;
      const list = (diags.get(doc.uri) || []).map(d => ({
        range: `${d.range.start.line + 1}:${d.range.start.character + 1}`,
        message: d.message
      }));

      const html = `<!doctype html><html><head><meta charset="utf-8"><style>
      body{font-family:sans-serif;background:#0b0d12;color:#e9edf5;padding:24px;}
      h1{margin:0 0 6px 0}table{width:100%;border-collapse:collapse;margin-top:8px}
      th,td{padding:10px 12px;border-bottom:1px solid #273044;text-align:left}
      .ok{color:#2ecc71}.no{color:#e74c3c}
      </style></head><body>
      <h1>Baseline Report</h1>
      <p><b>Target year:</b> ${targetYear}</p>
      <table><thead><tr><th>#</th><th>Position</th><th>Message</th></tr></thead><tbody>
      ${list.map((x, i) => `<tr><td>${i + 1}</td><td>${x.range}</td><td>${x.message}</td></tr>`).join('')}
      </tbody></table></body></html>`;

      const uri = await vscode.window.showSaveDialog({ filters: { HTML: ['html'] }, defaultUri: vscode.Uri.file('baseline-report.html') });
      if (!uri) return;
      await vscode.workspace.fs.writeFile(uri, Buffer.from(html, 'utf8'));
      vscode.window.showInformationMessage('HTML report exported.');
    })
  );
}

export function deactivate() {}
