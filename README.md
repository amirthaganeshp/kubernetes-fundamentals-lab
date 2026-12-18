# Kubernetes Fundamentals Lab — Visual Reference, YAML Playbook & GKE Guide

Visually explained, segmented Kubernetes guides paired with `kubeconform`-validated & `helm lint`-tested YAML manifests covering **Core Architecture (`Control Plane` vs `Worker Nodes`)**, ordered workload progression (`Pod → ReplicaSet → Deployment → Rollout → Rollback → Services → Ingress`), autoscaling (`HPA`, `CronJob`, `StatefulSet`), `Kustomize`, `Helm`, policy audits, and a **GKE (`gcloud container`) deep dive**.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/kubernetes-fundamentals-lab/

---

## Segmented Curriculum (Visual `.md` Guides + Validated YAML)

| Module | Topic Guides (`.md`) | Manifests & Code |
|---|---|---|
| [`00_kubectl_commands_basics/`](00_kubectl_commands_basics/README.md) | [Core Architecture, Key Objects & Benefits](00_kubectl_commands_basics/01_core_architecture_objects_and_benefits.md) · [YAML Anatomy & `kubectl` Cheat Sheet](00_kubectl_commands_basics/README.md) | [manifest_template.yaml](00_kubectl_commands_basics/manifest_template.yaml) |
| [`01_pods_deployments_services/`](01_pods_deployments_services/README.md) | [Ordered Progression: Pod → RS → Deployment → Rollout → Service → Ingress](01_pods_deployments_services/README.md) | `00`–`06` YAML files |
| [`02_scaling_jobs_and_state/`](02_scaling_jobs_and_state/README.md) | [01 `HPA` Autoscaling, `CronJob`s & `StatefulSet` Storage](02_scaling_jobs_and_state/01_hpa_cronjob_and_statefulset.md) | [hpa.yaml](02_scaling_jobs_and_state/hpa.yaml), [cronjob.yaml](02_scaling_jobs_and_state/cronjob.yaml), [statefulset-pvc.yaml](02_scaling_jobs_and_state/statefulset-pvc.yaml) |
| [`03_kustomize_overlays/`](03_kustomize_overlays/README.md) | [01 Base + `dev`/`prod` Strategic-Merge Overlays](03_kustomize_overlays/01_base_and_environment_overlays.md) | [base/](03_kustomize_overlays/base/kustomization.yaml), [overlays/dev/](03_kustomize_overlays/overlays/dev/kustomization.yaml), [overlays/prod/](03_kustomize_overlays/overlays/prod/kustomization.yaml) |
| [`04_helm_chart_basics/`](04_helm_chart_basics/README.md) | [01 Helm Chart Anatomy, `values.yaml` & Releases](04_helm_chart_basics/01_helm_chart_anatomy_and_releases.md) | [Chart.yaml](04_helm_chart_basics/charts/web-api/Chart.yaml), [values.yaml](04_helm_chart_basics/charts/web-api/values.yaml) |
| [`05_manifest_audit/`](05_manifest_audit/README.md) | [01 Probes, Resource Limits & Security Policy Audits](05_manifest_audit/01_policy_auditing_probes_and_security.md) | [k8s_audit.py](05_manifest_audit/k8s_audit.py) |
| [`06_gke_google_kubernetes_engine/`](06_gke_google_kubernetes_engine/README.md) | [GKE Deep Dive: Autopilot/Standard, `get-credentials`, Artifact Registry & Workload Identity](06_gke_google_kubernetes_engine/01_gke_clusters_registry_workload_identity.md) | `gcloud container` + `kubectl` GKE reference |

---

## Verification

```bash
uv sync
uv run ruff check .
uv run pytest -v
```
