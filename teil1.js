// Trader
const fm = FileManager.local();
const ordner = fm.joinPath(fm.documentsDirectory(), "Trader-Daten");
if (!fm.fileExists(ordner)) fm.createDirectory(ordner, true);
const pfad = n => fm.joinPath(ordner, n);
const NEU = "https://raw.githubusercontent.com/swaymaxy-coder/Trader-/main/";

function einfuegen(text) {
  const m = /^TRADERPAKET:(\d+):(\d+):([A-Za-z0-9+/=]+)\.([A-Za-z0-9+/=]+)$/.exec(String(text || "").trim());
  if (!m) return false;
  const p = m[3] + "." + m[4];
  let h = 7;
  for (let i = 0; i < p.length; i++) h = (h * 31 + p.charCodeAt(i)) % 2147483647;
  if (p.length !== Number(m[1]) || h !== Number(m[2])) return false;
  fm.writeString(pfad("app.txt"), m[4]);
  fm.writeString(pfad("kern.js"), Data.fromBase64String(m[3]).toRawString());
  return true;
}
async function holen() {
  const r = new Request(NEU + "teil2.txt?" + Date.now());
  r.timeoutInterval = 60;
  const text = (await r.load()).toRawString();
  if (r.response.statusCode !== 200 || !einfuegen(text)) throw new Error("Die App kam nicht vollständig an.");
}
const kern = () => fm.fileExists(pfad("kern.js")) ? fm.read(pfad("kern.js")).toRawString() : "";
const starten = () => new (Object.getPrototypeOf(async () => {}).constructor)(kern())();

// Fassungen vor 9 können sich nicht selbst erneuern, also einmal von hier aus holen
let grund = "";
if (!/VERSION = Number\("\d+"\)/.test(kern())) try { await holen(); } catch (e) { grund = String(e.message || e); }
for (let los = !!kern(); ; ) {
  if (los) try { await starten(); break; } catch (e) { grund = String(e.message || e); }
  const a = new Alert();
  a.title = "Trader startet nicht";
  a.message = "Prüf dein Internet und versuch es noch einmal.\n\nGrund: " + grund;
  a.addAction("Neu laden");
  a.addAction("Aus Kopie einfügen");
  a.addCancelAction("Schließen");
  const wahl = await a.present();
  if (wahl < 0) break;
  try {
    if (wahl === 0) await holen();
    else if (!einfuegen(Pasteboard.pasteString())) throw new Error("In der Kopie ist die App nicht drin.");
    los = true;
  } catch (e) { grund = String(e.message || e); los = false; }
}
Script.complete();
