# 04 · Parameterized Releases with `Helm` (`web-api` Chart)

Package multi-file Kubernetes apps into versioned, rollback-ready **Helm Charts** driven cleanly by `values.yaml`.

## Guides & Chart Files
- **[01_helm_chart_anatomy_and_releases.md](01_helm_chart_anatomy_and_releases.md)** — How `Chart.yaml`, `values.yaml`, and Go templates (`{{ .Values.replicaCount }}`) render repeatable releases.
- Chart: [Chart.yaml](charts/web-api/Chart.yaml) · [values.yaml](charts/web-api/values.yaml) · [templates/](charts/web-api/templates/deployment.yaml)
