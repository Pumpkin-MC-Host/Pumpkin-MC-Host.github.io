# PumpkinMC Host — veröffentlichte Seite

## Hier anschauen

**https://www.pumpkinmchost.dpdns.org/**

| Was | Adresse |
| --- | --- |
| Öffentliche Seite | https://www.pumpkinmchost.dpdns.org/ |
| GitHub-Pages-Adresse (leitet auf die Domain um) | https://pumpkin-mc-host.github.io/ |
| WASM-Paket, direkter Download | https://www.pumpkinmchost.dpdns.org/wasm/pumpkin-web-pkg.zip |

Quellcode und Entwicklung: https://github.com/MundoFahrer-AI/pumpkin-mc-host

## Was in diesem Repository liegt

Dieses Repository enthält **nur das veröffentlichte Ergebnis**, nicht den Quellcode.

- Branch `main`: nur diese README.
- Branch `gh-pages`: der komplette, von GitHub Pages ausgelieferte Dateibaum
  (`index.html`, `assets/`, `wasm/`, `oauth/`, `CNAME`, `.nojekyll`).

## Bitte `gh-pages` nicht von Hand bearbeiten

Der Deploy in `MundoFahrer-AI/pumpkin-mc-host` baut den Branch mit
`force_orphan: true` komplett neu. Jede manuelle Änderung an `gh-pages`
verschwindet beim nächsten Deploy.

Das gilt auch für die `CNAME`-Datei: sie wird seit Commit `bc4e7f9` aus
`public/CNAME` des Quellrepositories erzeugt und bei jedem Deploy mit
ausgeliefert. Die Domain muss daher **nicht** mehr hier gepflegt werden.

## Welche Version gerade live ist

Die Commit-Nachricht auf `gh-pages` nennt den Quell-Commit, aus dem der Stand
gebaut wurde:

```bash
git ls-remote https://github.com/Pumpkin-MC-Host/Pumpkin-MC-Host.github.io.git gh-pages
```

Prüfen, ob die Seite und das Paket erreichbar sind:

```bash
curl -sSL -o /dev/null -w '%{http_code}\n' https://www.pumpkinmchost.dpdns.org/
curl -sSL https://www.pumpkinmchost.dpdns.org/wasm/pumpkin-web-pkg.zip | sha256sum
```
