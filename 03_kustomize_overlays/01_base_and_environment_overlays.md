# 03.1 · `Kustomize` Base + `dev` / `prod` Strategic-Merge Overlays

## What It Means & Why We Need It
Copy-pasting `deployment.yaml` into `dev-deployment.yaml` and `prod-deployment.yaml` drifts almost immediately when someone adds an env var or probe only to `dev`. **`Kustomize`** keeps all shared config inside `base/` and lets `overlays/prod/` override *only* replicas, image tags, or CPU limits cleanly!

---

## 1. Visual Base → Overlay Architecture

```text
03_kustomize_overlays/
├── base/ (deployment.yaml + service.yaml)
│      ├──▶ overlays/dev/   (replicas: 1, low CPU limits)   ──▶ kubectl apply -k overlays/dev
│      └──▶ overlays/prod/  (replicas: 5, high CPU limits)  ──▶ kubectl apply -k overlays/prod
```
