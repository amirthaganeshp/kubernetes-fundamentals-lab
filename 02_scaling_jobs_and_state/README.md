# 02 · Autoscaling (`HPA`), Scheduled `CronJob`s & Stateful Storage (`StatefulSet`)

Manage elastic CPU autoscaling, recurring cluster jobs, and persistent database identities (`PVC` per ordinal pod).

## Guides & Manifests
- **[01_hpa_cronjob_and_statefulset.md](01_hpa_cronjob_and_statefulset.md)** — Visual contrast between `Deployment` (interchangeable Pods) vs `StatefulSet` (sticky `pod-0` + dedicated PVC), `HPA v2` scaling formula, and `CronJob` concurrency guards.
- Manifests: [hpa.yaml](hpa.yaml) · [cronjob.yaml](cronjob.yaml) · [statefulset-pvc.yaml](statefulset-pvc.yaml)
