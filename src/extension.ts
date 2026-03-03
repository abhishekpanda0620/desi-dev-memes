import * as vscode from 'vscode';
import { AudioEngine } from './audioEngine';
import { registerEventListeners } from './eventListeners';

export function activate(context: vscode.ExtensionContext) {
    console.log('[DDM] 🎬 Desi Dev Meme extension is now active!');

    // Initialize the audio engine (auto-detects ffplay vs webview)
    const audioEngine = new AudioEngine(context);

    // Register all meme trigger listeners
    const listeners = registerEventListeners(context, audioEngine);

    // ── Test command ──────────────────────────────────
    const helloCmd = vscode.commands.registerCommand('desi-dev-meme.helloWorld', () => {
        const successSounds = ['success.mp3', 'success_jeet_gaye.mp3', 'success_aag_laga_di.mp3', 'success_mogambo.mp3'];
        const pick = successSounds[Math.floor(Math.random() * successSounds.length)];
        vscode.window.showInformationMessage(`Desi Dev Meme 🔊 — Playing: ${pick}`);
        audioEngine.playSound(pick);
    });

    // ── Toggle command ───────────────────────────────
    const toggleCmd = vscode.commands.registerCommand('ddm.toggleEnable', async () => {
        const cfg = vscode.workspace.getConfiguration('ddm');
        const current = cfg.get<boolean>('enable', true);
        await cfg.update('enable', !current, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(
            `DDM Sounds: ${!current ? '🔊 Enabled' : '🔇 Disabled'}`
        );
    });

    // ── Status bar item ──────────────────────────────
    const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBar.command = 'ddm.toggleEnable';
    updateStatusBar(statusBar);
    statusBar.show();

    // Keep status bar in sync with config changes
    const configWatcher = vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('ddm.enable')) {
            updateStatusBar(statusBar);
        }
    });

    context.subscriptions.push(helloCmd, toggleCmd, statusBar, configWatcher, ...listeners);
}

/** Update the status bar icon/text based on current ddm.enable value */
function updateStatusBar(item: vscode.StatusBarItem) {
    const enabled = vscode.workspace.getConfiguration('ddm').get<boolean>('enable', true);
    item.text = enabled ? '$(unmute) DDM' : '$(mute) DDM';
    item.tooltip = enabled ? 'DDM Sounds: ON (click to toggle)' : 'DDM Sounds: OFF (click to toggle)';
}

export function deactivate() {}
