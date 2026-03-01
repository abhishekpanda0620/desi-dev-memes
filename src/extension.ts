import * as vscode from 'vscode';
import { AudioEngine } from './audioEngine';
import { registerEventListeners } from './eventListeners';

export function activate(context: vscode.ExtensionContext) {
    console.log('[DDM] 🎬 Desi Dev Meme extension is now active!');

    // Initialize the audio engine (auto-detects ffplay vs webview)
    const audioEngine = new AudioEngine(context);

    // Register all meme trigger listeners
    const listeners = registerEventListeners(context, audioEngine);

    // Register the test command
    const helloCmd = vscode.commands.registerCommand('desi-dev-meme.helloWorld', () => {
        const successSounds = ['success.mp3', 'success_jeet_gaye.mp3', 'success_aag_laga_di.mp3', 'success_mogambo.mp3'];
        const pick = successSounds[Math.floor(Math.random() * successSounds.length)];
        vscode.window.showInformationMessage(`Desi Dev Meme 🔊 — Playing: ${pick}`);
        audioEngine.playSound(pick);
    });

    context.subscriptions.push(helloCmd, ...listeners);
}

export function deactivate() {}
