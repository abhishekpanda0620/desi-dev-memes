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
        vscode.window.showInformationMessage('Desi Dev Meme 🔊 — All Is Well!');
        audioEngine.playSound('success.mp3');
    });

    context.subscriptions.push(helloCmd, ...listeners);
}

export function deactivate() {}
