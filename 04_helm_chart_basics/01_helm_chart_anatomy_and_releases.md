# 04.1 · Helm Chart Anatomy (`Chart.yaml` + `values.yaml` + `templates/`)

## What It Means & Why We Need It
Whereas `Kustomize` patches raw YAML cleanly without parameters, **`Helm`** acts as the **package manager (`apt`/`brew`) of Kubernetes**—bundling templates + defaults + release versioning so `helm upgrade --install` or `helm rollback web-api 1` manages multi-manifest upgrades atomically!

---

## 1. Visual Helm Render Flow (`helm template` / `helm lint`)

```mermaid
flowchart LR
  Vals["values.yaml (replicaCount: 2, tag: 1.0.0)"] --> Engine["Go Template Engine (templates/deployment.yaml)"]
  CLI["--set replicaCount=4"] --> Engine
  Engine --> YAML["Final Valid Kubernetes YAML Manifests"]
```
