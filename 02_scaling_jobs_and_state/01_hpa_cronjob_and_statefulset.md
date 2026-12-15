# 02.1 · `HPA` Autoscaling, `CronJob`s & `StatefulSet` Storage

## What They Mean & Why We Need Them
Stateless web APIs scale horizontally cleanly (`Deployment` + `HPA`), whereas PostgreSQL/Kafka pods **cannot share the same random scratch disk**! **`StatefulSet`** gives each pod a deterministic network ID (`db-0`, `db-1`) permanently bound to its own **`PersistentVolumeClaim`**.

---

## 1. Visual Workload Selection & Scaling Formula

```mermaid
flowchart LR
  Kind{"Workload Need?"}
  Kind -- "Elastic Stateless API" --> HPA["Deployment + HPA v2 (desired = ceil(current * cpu / target))"]
  Kind -- "Scheduled Batch Task" --> Cron["CronJob (concurrencyPolicy: Forbid)"]
  Kind -- "Database / Message Queue" --> STS["StatefulSet + volumeClaimTemplates (db-0 <-> pvc-0)"]
```

| Resource | Pod Naming & Identity | Storage (`PVC`) | Key Production Field |
|---|---|---|---|
| **`HPA` (`autoscaling/v2`)** | Controls `Deployment` replica count | Ephemeral or shared | Requires `resources.requests.cpu` set on Pods! |
| **`CronJob` (`batch/v1`)** | Spawns one-off `Job` Pods on schedule | Ephemeral | Set **`concurrencyPolicy: Forbid`** to stop slow jobs overlapping! |
| **`StatefulSet`** | Sticky ordinals (`postgres-0`, `postgres-1`) | **`volumeClaimTemplates`** creates 1 dedicated PVC per Pod! | Paired with **Headless Service (`clusterIP: None`)** |
