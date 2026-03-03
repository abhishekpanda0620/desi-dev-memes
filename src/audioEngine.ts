import * as vscode from 'vscode';
import { exec, execSync, ChildProcess } from 'child_process';
import * as path from 'path';

/**
 * Dual-mode Audio Engine for playing meme sounds.
 * 
 * Strategy:
 *  1. Check if `ffplay` (from ffmpeg) is available on the system.
 *  2. If yes → use system-level playback (instant, no autoplay issues).
 *  3. If no  → fall back to a VS Code Webview with AudioContext.
 */
export class AudioEngine {
    private mediaFolder: string;
    private currentProcess: ChildProcess | undefined;
    private useSystemPlayer: boolean;
    private panel: vscode.WebviewPanel | undefined;
    private context: vscode.ExtensionContext;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.mediaFolder = path.join(context.extensionPath, 'media');
        this.useSystemPlayer = this.detectSystemPlayer();
    }

    /** Check if ffplay is installed on the system */
    private detectSystemPlayer(): boolean {
        try {
            execSync('which ffplay', { stdio: 'ignore' });
            console.log('[DDM] ✅ Using system audio player (ffplay)');
            return true;
        } catch {
            console.log('[DDM] ⚠️ ffplay not found, using Webview audio fallback');
            return false;
        }
    }

    /** Read current volume (0–100) from user settings */
    private getVolume(): number {
        return vscode.workspace.getConfiguration('ddm').get<number>('volume', 80);
    }

    /** Public API — plays a sound file from the media/ folder */
    public playSound(soundFileName: string) {
        const filePath = path.join(this.mediaFolder, soundFileName);
        const volume = this.getVolume();
        console.log(`[DDM] 🔊 Playing: ${soundFileName} (mode: ${this.useSystemPlayer ? 'ffplay' : 'webview'}, vol: ${volume})`);

        if (this.useSystemPlayer) {
            this.playSoundSystem(filePath, volume);
        } else {
            this.playSoundWebview(filePath, volume);
        }
    }

    // ─────────────────────────────────────────────
    // System-level playback (ffplay)
    // ─────────────────────────────────────────────

    private playSoundSystem(filePath: string, volume: number) {
        // Kill any currently playing sound to avoid overlap
        if (this.currentProcess) {
            this.currentProcess.kill();
            this.currentProcess = undefined;
        }

        const command = `ffplay -nodisp -autoexit -loglevel quiet -volume ${volume} "${filePath}"`;
        this.currentProcess = exec(command, (error) => {
            if (error && error.killed) { return; } // intentionally killed
            if (error) {
                console.error('[DDM] ffplay error:', error.message);
                // Last resort: try afplay (Mac) / aplay (Linux WAV only)
                const fallback = process.platform === 'darwin'
                    ? `afplay "${filePath}"`
                    : `aplay "${filePath}"`;
                exec(fallback, (fbErr) => {
                    if (fbErr) {
                        console.warn('[DDM] System audio failed entirely, switching to Webview');
                        this.useSystemPlayer = false;
                        this.playSoundWebview(filePath, volume);
                    }
                });
            }
            this.currentProcess = undefined;
        });
    }

    // ─────────────────────────────────────────────
    // Webview-based playback (fallback)
    // ─────────────────────────────────────────────

    private initWebview() {
        if (this.panel) { return; }

        const mediaUri = vscode.Uri.file(this.mediaFolder);
        this.panel = vscode.window.createWebviewPanel(
            'ddmAudio',
            'DDM Audio Player 🔊',
            { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
            { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [mediaUri] }
        );
        this.panel.webview.html = this.getWebviewHtml();
        this.panel.onDidDispose(() => { this.panel = undefined; }, null, this.context.subscriptions);
    }

    private playSoundWebview(filePath: string, volume: number) {
        this.initWebview();
        if (this.panel) {
            const soundUri = this.panel.webview.asWebviewUri(vscode.Uri.file(filePath));
            this.panel.webview.postMessage({
                command: 'play',
                src: soundUri.toString(),
                name: path.basename(filePath),
                volume: volume / 100  // Normalize 0–100 → 0.0–1.0
            });
        }
    }

    private getWebviewHtml(): string {
        return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>DDM Audio</title>
<style>
    body { background:#1e1e2e; color:#cdd6f4; font-family:monospace;
           display:flex; align-items:center; justify-content:center;
           height:100vh; margin:0; flex-direction:column; }
    h2 { font-size:1.5em; } #status { color:#a6e3a1; margin-top:8px; }
</style></head>
<body>
    <h2>🎧 DDM Audio Engine</h2>
    <p id="status">Waiting for meme triggers...</p>
    <p style="color:#f38ba8;font-size:0.9em;">Click anywhere on this panel first to enable audio</p>
    <script>
        const statusEl = document.getElementById('status');
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        document.addEventListener('click', () => {
            if (audioCtx.state === 'suspended') { audioCtx.resume(); }
            statusEl.textContent = '✅ Audio enabled!';
        }, { once: true });
        window.addEventListener('message', async event => {
            const msg = event.data;
            if (msg.command === 'play') {
                statusEl.textContent = '🔊 Playing: ' + msg.name;
                try {
                    if (audioCtx.state === 'suspended') { await audioCtx.resume(); }
                    const buf = await (await fetch(msg.src)).arrayBuffer();
                    const decoded = await audioCtx.decodeAudioData(buf);
                    const src = audioCtx.createBufferSource();
                    const gainNode = audioCtx.createGain();
                    gainNode.gain.value = msg.volume ?? 0.8;
                    src.buffer = decoded;
                    src.connect(gainNode).connect(audioCtx.destination);
                    src.start(0);
                    src.onended = () => { statusEl.textContent = '✅ Finished: ' + msg.name; };
                } catch (e) { statusEl.textContent = '❌ ' + e.message; }
            }
        });
    </script>
</body></html>`;
    }
}
