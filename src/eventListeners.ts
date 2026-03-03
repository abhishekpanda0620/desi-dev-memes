import * as vscode from 'vscode';
import * as path from 'path';
import { AudioEngine } from './audioEngine';

/** Sound file name constants */
const Sounds = {
    ERROR: 'error.mp3',
    DRAMATIC: 'dramatic.mp3',
    KHATAM: 'khatam.mp3',
    LEGACY: 'dekhna_pad_raha_hai.mp3',
    DEPLOY_SUCCESS: 'level_niklenge.mp3',
} as const;

/** Sound pools for random playback */
const SuccessSounds = [
    'success_jeet_gaye.mp3',    // Jeet Gaye! – Lagaan
    'success_aag_laga_di.mp3',  // Aag Laga Di! – Annu Malik
    'success_mogambo.mp3',      // Mogambo Khush Hua – Mr. India
];

const WarningSounds = [
    'warning.mp3',              // Dekha aapne – Amitabh Bachchan
    'warning_ddlj.mp3',        // Bade Bade Deshon Mein – DDLJ
];

/** Pick a random item from an array */
function pickRandom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

/** Error thresholds for escalating sounds */
const Thresholds = {
    KHATAM: 100,     // 100+ errors → "Khatam Tata Bye Bye"
    DRAMATIC: 50,    // 50+ errors  → Dramatic Bollywood BGM
} as const;

/** Read DDM settings live (so changes apply without restart) */
function getConfig() {
    const cfg = vscode.workspace.getConfiguration('ddm');
    return {
        enabled: cfg.get<boolean>('enable', true),
        cooldownMs: cfg.get<number>('cooldownMs', 5000),
        debounceMs: cfg.get<number>('debounceMs', 1500),
    };
}

/**
 * Registers all event listeners that trigger meme sounds.
 * Returns an array of disposables for cleanup.
 */
export function registerEventListeners(
    context: vscode.ExtensionContext,
    audioEngine: AudioEngine
): vscode.Disposable[] {
    const disposables: vscode.Disposable[] = [];

    disposables.push(createDiagnosticsListener(audioEngine));
    disposables.push(createDocumentOpenListener(audioEngine));
    disposables.push(createTaskListener(audioEngine));

    return disposables;
}

// ─────────────────────────────────────────────
// Diagnostics Listener
//   Errors  → Band Karo / Dramatic / Khatam
//   Fixed!  → Success sound (errors drop to 0)
// ─────────────────────────────────────────────

function createDiagnosticsListener(audioEngine: AudioEngine): vscode.Disposable {
    let debounceTimer: NodeJS.Timeout | undefined;
    let lastPlayedAt = 0;

    // Track previous error count per file so we can detect "fixed!" transitions
    const previousErrorCounts = new Map<string, number>();

    return vscode.languages.onDidChangeDiagnostics(() => {
        const { enabled, debounceMs, cooldownMs } = getConfig();
        if (!enabled) { return; }

        // Trailing debounce: reset timer on each event, fire after silence
        if (debounceTimer) { clearTimeout(debounceTimer); }

        debounceTimer = setTimeout(() => {
            debounceTimer = undefined;

            const activeEditor = vscode.window.activeTextEditor;
            if (!activeEditor) { return; }

            // Cooldown to prevent sound spam
            const now = Date.now();
            if (now - lastPlayedAt < cooldownMs) { return; }

            // Count errors and warnings ONLY in the currently active file
            const activeUri = activeEditor.document.uri;
            const fileKey = activeUri.toString();
            const diagnostics = vscode.languages.getDiagnostics(activeUri);
            const errorCount = diagnostics.filter(
                d => d.severity === vscode.DiagnosticSeverity.Error
            ).length;
            const warningCount = diagnostics.filter(
                d => d.severity === vscode.DiagnosticSeverity.Warning
            ).length;

            const prevErrors = previousErrorCounts.get(fileKey) ?? 0;
            previousErrorCounts.set(fileKey, errorCount);

            console.log(`[DDM] ${path.basename(activeUri.fsPath)}: ${errorCount} errors (prev: ${prevErrors}), ${warningCount} warnings`);

            if (errorCount >= Thresholds.KHATAM) {
                audioEngine.playSound(Sounds.KHATAM);
                lastPlayedAt = now;
            } else if (errorCount > Thresholds.DRAMATIC) {
                audioEngine.playSound(Sounds.DRAMATIC);
                lastPlayedAt = now;
            } else if (errorCount > 0) {
                audioEngine.playSound(Sounds.ERROR);
                lastPlayedAt = now;
            } else if (prevErrors > 0 && errorCount === 0) {
                // 🎉 Errors went from >0 to 0 — you fixed it!
                console.log(`[DDM] 🎉 All errors fixed in ${path.basename(activeUri.fsPath)}!`);
                audioEngine.playSound(pickRandom(SuccessSounds));
                lastPlayedAt = now;
            } else if (warningCount > 0) {
                audioEngine.playSound(pickRandom(WarningSounds));
                lastPlayedAt = now;
            }
        }, debounceMs);
    });
}

// ─────────────────────────────────────────────
// Document Open Listener (Legacy / Long files / No comments)
// ─────────────────────────────────────────────

function createDocumentOpenListener(audioEngine: AudioEngine): vscode.Disposable {
    return vscode.workspace.onDidOpenTextDocument((doc) => {
        if (!getConfig().enabled) { return; }
        if (doc.uri.scheme !== 'file') { return; }

        const shouldTrigger = isLegacyCode(doc) || isHugeFile(doc) || hasNoComments(doc);

        if (shouldTrigger) {
            audioEngine.playSound(Sounds.LEGACY);
        }
    });
}

/** File has 2000+ lines */
function isHugeFile(doc: vscode.TextDocument): boolean {
    return doc.lineCount >= 2000;
}

/** First 500 lines have zero comments */
function hasNoComments(doc: vscode.TextDocument): boolean {
    if (doc.lineCount <= 50) { return false; }
    const text = doc.getText(new vscode.Range(0, 0, Math.min(doc.lineCount, 500), 0));
    return !text.includes('//') && !text.includes('/*') && !text.includes('<!--') && !text.includes('#');
}

/** Filename contains "legacy" or "old" */
function isLegacyCode(doc: vscode.TextDocument): boolean {
    const name = doc.fileName.toLowerCase();
    return name.includes('legacy') || name.includes('old');
}

// ─────────────────────────────────────────────
// Task Completion Listener (Deploy → Level Niklenge / Success → All Is Well)
// ─────────────────────────────────────────────

function createTaskListener(audioEngine: AudioEngine): vscode.Disposable {
    const deployKeywords = ['deploy', 'terraform apply', 'kubectl', 'kube', 'prod'];

    return vscode.tasks.onDidEndTaskProcess((e) => {
        if (!getConfig().enabled) { return; }
        if (e.exitCode === 0) {
            const taskName = e.execution.task.name.toLowerCase();
            const isDeployment = deployKeywords.some(kw => taskName.includes(kw));
            audioEngine.playSound(isDeployment ? Sounds.DEPLOY_SUCCESS : pickRandom(SuccessSounds));
        } else {
            audioEngine.playSound(Sounds.ERROR);
        }
    });
}
