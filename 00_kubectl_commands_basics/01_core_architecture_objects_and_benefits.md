# 00.1 · Kubernetes Core Architecture, Key Objects & Benefits

Kubernetes orchestrates containers across a **cluster** divided into two cooperating layers: the **Control Plane (Brain)** and **Worker Nodes (Muscle)**.

---

## 1. Visual Core Architecture (`Control Plane` vs `Worker Nodes`)

```mermaid
flowchart LR
  DEV["Developer / kubectl\n(YAML Desired State)"] -- "REST API" --> API["kube-apiserver\n(Cluster Gateway)"]
  subgraph CP["Control Plane (Master Layer)"]
    API <--> ETCD[("etcd\nCluster State Store")]
    API <--> SCH["kube-scheduler\nPicks Best Node"]
    API <--> CM["kube-controller-manager\nMaintains Desired Replicas"]
  end
  subgraph WN["Worker Node(s)"]
    KUB["kubelet\nAgent running Pods"] <--> API
    KP["kube-proxy\nService Network Rules"] <--> API
    CRT["Container Runtime (containerd / CRI-O)\nRuns Containers inside Pods"]
    KUB --> CRT
  end
```

### Containment Hierarchy (`Cluster ⊃ Worker Nodes ⊃ Pods ⊃ Containers`)
```mermaid
flowchart TB
  subgraph CL["Kubernetes Cluster"]
    CPB["Control Plane (API Server, etcd, Scheduler, Controller Mgr)"]
    subgraph N1["Worker Node 1 (kubelet + kube-proxy + containerd)"]
      P1["Pod: web-api-1 (10.24.1.5)\n[Container: api :8080]"]
      P2["Pod: redis-0 (10.24.1.8)\n[Container: redis :6379]"]
    end
    subgraph N2["Worker Node 2 (kubelet + kube-proxy + containerd)"]
      P3["Pod: web-api-2 (10.24.2.7)\n[Container: api :8080]"]
    end
  end
```

### Control Plane (Master) Components
1. **API Server (`kube-apiserver`):** Single entry point for all `kubectl` commands, dashboard calls, and internal node agents; validates YAML and reads/writes cluster state.
2. **`etcd`:** Consistent distributed key-value database storing *every* cluster object (`Pods`, `Deployments`, `Secrets`, node health).
3. **Scheduler (`kube-scheduler`):** Watches newly created unscheduled Pods and assigns them to a healthy Worker Node with enough CPU/RAM.
4. **Controller Manager (`kube-controller-manager`):** Runs continuous reconciliation loops comparing **Actual State vs Desired State** (e.g., if `replicas: 3` drops to `2`, it immediately launches a replacement).

### Worker Node Components
1. **Kubelet:** Node agent watching the API Server for assigned Pods, ensuring containers stay healthy via probes and reporting node metrics back.
2. **Kube-proxy:** Maintains host iptables/IPVS rules so stable `Service` virtual IPs forward traffic reliably to live Pod IPs.
3. **Container Runtime (`containerd` / `CRI-O`):** Pulls container images from registries (Docker Hub / Artifact Registry) and runs isolated Linux containers.

---

## 2. Key Kubernetes Objects (Declarative YAML Building Blocks)

| Object (`kind`) | What It Is | Why You Need It |
|---|---|---|
| **`Pod`** | Smallest deployable unit wrapping 1+ tightly coupled containers sharing IP & volumes | Runs your actual app container(s); ephemeral—never deploy raw Pods alone in prod |
| **`Deployment`** | High-level controller managing stateless ReplicaSets declaratively | Provides zero-downtime rolling updates & instant `rollout undo` rollbacks |
| **`Service` & `Ingress`** | `Service` = stable internal virtual IP/DNS for ephemeral Pods; `Ingress` = external HTTP/HTTPS L7 router | Pods get new IPs when restarted; `Service`/`Ingress` keep endpoints stable |
| **`ConfigMap` & `Secret`** | Decouples plain config (`ENV`) & sensitive credentials (API tokens/passwords) from images | Reuse 1 container image cleanly across `dev`, `staging`, and `prod` |
| **`PersistentVolume (PV / PVC)`** | Cluster storage abstracted cleanly from Pod lifecycle | Survives Pod crashes/reschedules (databases, uploads, stateful queues) |

---

## 3. Why Teams Run Kubernetes

- **Self-Healing:** Automatically restarts crashing containers, replaces unresponsive Pods failing readiness/liveness probes, and reschedules workloads when a Worker Node dies.
- **Automated Scaling (`HPA` / `Cluster Autoscaler`):** Expands Pod count horizontally on CPU/memory/custom load and adds/removes cloud VM nodes automatically.
- **Zero-Downtime Rollouts:** Gradually replaces `v1` Pods with `v2` (`maxUnavailable: 0`) and supports single-command rollbacks (`kubectl rollout undo`).
- **Portability (`Minikube / Kind ↔ GKE / EKS / AKS`):** Run identical declarative YAML manifests on your laptop or any managed cloud cluster (**Google GKE**, **AWS EKS**, **Azure AKS**).
