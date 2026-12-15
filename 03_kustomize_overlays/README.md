# 03 · Declarative Environment Overlays with `Kustomize`

Share **one base YAML manifest** across `dev`, `staging`, and `prod` without templating strings or copy-pasting whole files (`kubectl apply -k`).

## Guides & Manifests
- **[01_base_and_environment_overlays.md](01_base_and_environment_overlays.md)** — Visual Base → Overlay strategic-merge patch flow for replica counts, memory limits, and environment tags.
- Files: [base/](base/kustomization.yaml) · [overlays/dev/](overlays/dev/kustomization.yaml) · [overlays/prod/](overlays/prod/kustomization.yaml)
