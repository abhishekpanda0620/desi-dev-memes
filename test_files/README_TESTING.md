# 🧪 DDM Sound Test Guide

## How to test each sound

**IMPORTANT**: Open these files in the **Extension Development Host** window (press F5 first)!

| # | Sound               | How to Trigger                         |
|---|---------------------|----------------------------------------|
| 1 | Band Karo           | Open `trigger_band_karo.ts`            |
| 2 | Dramatic BGM        | Open `trigger_dramatic.ts`             |
| 3 | Khatam Tata Bye Bye | Open `trigger_khatam.ts`               |
| 4 | Warning (Amitabh)   | Open `trigger_warning.ts`              |
| 5 | Dekhna Pad Raha Hai | Open `trigger_legacy.ts`               |
| 6 | All Is Well         | `Ctrl+Shift+P` → **Hello World**       |
| 7 | Level Niklenge      | `Ctrl+Shift+P` → **Run Task** → **DDM: Test Deploy Success** |
| 8 | Error (task fail)   | `Ctrl+Shift+P` → **Run Task** → **DDM: Test Task Fail**      |

## Steps
1. Press `F5` to open Extension Development Host
2. In the new window, do `File → Open File`
3. Open any of the `trigger_*.ts` files above
4. Wait 2-3 seconds for diagnostics to settle
5. You should hear the corresponding sound!

## Testing Deploy Sounds
1. In the Extension Dev Host, press `Ctrl+Shift+P` → type **Run Task**
2. Select **DDM: Test Deploy Success** → hear "Level Niklenge" 🚀
3. Select **DDM: Test Task Fail** → hear "Band Karo" 🐛

## Notes
- Wait **5 seconds** between tests (cooldown prevents spam)
- Check the **Debug Console** for `[DDM]` logs
- The legacy file triggers on **open**, not on errors
- Warning triggers only when there are warnings but **zero errors**
