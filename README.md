# PumpkinMC Host — published site

## Where to view it

**https://www.pumpkinmchost.dpdns.org/**

| What | Address |
| --- | --- |
| Public site | https://www.pumpkinmchost.dpdns.org/ |
| GitHub Pages address (redirects to the domain) | https://pumpkin-mc-host.github.io/ |
| WASM package, direct download | https://www.pumpkinmchost.dpdns.org/wasm/pumpkin-web-pkg.zip |

Source code and development: https://github.com/MundoFahrer-AI/pumpkin-mc-host

## What this repository contains

This repository holds **the published output only**, not the source code.

- Branch `main`: this README only.
- Branch `gh-pages`: the complete file tree served by GitHub Pages
  (`index.html`, `assets/`, `wasm/`, `oauth/`, `CNAME`, `.nojekyll`).

## Do not edit `gh-pages` by hand

The deploy workflow in `MundoFahrer-AI/pumpkin-mc-host` rebuilds that branch
with `force_orphan: true`. Every manual change to `gh-pages` disappears on the
next deploy.

That includes the `CNAME` file: since commit `bc4e7f9` it is generated from
`public/CNAME` in the source repository and shipped with every deploy. The
domain therefore no longer needs to be maintained here.

## Which version is currently live

The commit message on `gh-pages` names the source commit the site was built
from:

```bash
git ls-remote https://github.com/Pumpkin-MC-Host/Pumpkin-MC-Host.github.io.git gh-pages
```

Check that the site and the package are reachable:

```bash
curl -sSL -o /dev/null -w '%{http_code}\n' https://www.pumpkinmchost.dpdns.org/
curl -sSL https://www.pumpkinmchost.dpdns.org/wasm/pumpkin-web-pkg.zip | sha256sum
```
