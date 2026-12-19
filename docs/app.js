const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Core Cluster Architecture (Control Plane vs Worker Nodes) ---
const ARCH_NODES = [
  { id: 'apiserver', lbl: 'API Server', layer: 'Control Plane', desc: 'Cluster REST gateway & entry point for every <code>kubectl</code> command. Validates declarative YAML and coordinates all Control Plane & Worker agents.' },
  { id: 'etcd', lbl: 'etcd', layer: 'Control Plane', desc: 'Consistent distributed key-value database holding the cluster’s entire desired & live state (Pods, Deployments, Secrets, ConfigMaps).' },
  { id: 'scheduler', lbl: 'Scheduler', layer: 'Control Plane', desc: 'Watches newly created unassigned Pods and places each onto an optimal Worker Node matching CPU, RAM, and affinity constraints.' },
  { id: 'controller', lbl: 'Controller Mgr', layer: 'Control Plane', desc: 'Continuously reconciles Actual vs Desired state (e.g., if 1 of 3 Pods dies, ReplicaSet controller triggers replacement immediately).' },
  { id: 'kubelet', lbl: 'Kubelet', layer: 'Worker Node', desc: 'Primary node agent watching API Server specs, commanding Container Runtime to start containers, running Liveness/Readiness probes, and reporting status.' },
  { id: 'kubeproxy', lbl: 'Kube-proxy', layer: 'Worker Node', desc: 'Manages host iptables / IPVS networking rules so virtual <code>ClusterIP</code> Service addresses route cleanly to live Pod IPs across nodes.' },
  { id: 'runtime', lbl: 'containerd', layer: 'Worker Node', desc: 'Container Runtime Interface (<code>containerd</code> / <code>CRI-O</code>) that pulls OCI images from Docker Hub / Artifact Registry and executes isolated containers.' },
];
let archId = 'apiserver';
function renderArch() {
  document.getElementById('archTabs').innerHTML = ARCH_NODES.map((a) => `<button type="button" class="seg-btn ${a.id === archId ? 'active' : ''}" data-id="${a.id}">${a.lbl}</button>`).join('');
  document.getElementById('archTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { archId = b.dataset.id; renderArch(); }));

  const bx = (id, x, y, w, h, title, sub) => {
    const on = id === archId;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${on ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.1)'}" stroke="${on ? 'var(--accent)' : 'rgba(148,163,184,0.35)'}" stroke-width="${on ? 2.2 : 1.2}"/><text x="${x + w / 2}" y="${y + 22}" text-anchor="middle" fill="${on ? 'var(--accent)' : 'var(--text)'}" font-size="11.5" font-weight="800">${title}</text><text x="${x + w / 2}" y="${y + 39}" text-anchor="middle" fill="var(--muted)" font-size="9.5">${sub}</text>`;
  };
  document.getElementById('archSvg').innerHTML = `<svg viewBox="0 0 920 185">
    <rect x="8" y="28" width="128" height="122" rx="10" fill="rgba(251,191,36,0.1)" stroke="#fbbf24"/><text x="72" y="76" text-anchor="middle" fill="#d97706" font-size="12" font-weight="800">kubectl / YAML</text><text x="72" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">Desired State</text>
    <line x1="136" y1="88" x2="175" y2="88" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="175" y="10" width="352" height="164" rx="10" fill="rgba(56,189,248,0.06)" stroke="var(--accent)" stroke-dasharray="4 3"/>
    <text x="351" y="28" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="800">CONTROL PLANE (MASTER BRAIN)</text>
    ${bx('apiserver', 190, 40, 152, 54, 'kube-apiserver', 'REST / YAML Gateway')}
    ${bx('etcd', 360, 40, 152, 54, 'etcd', 'Cluster State Store')}
    ${bx('scheduler', 190, 108, 152, 54, 'kube-scheduler', 'Node Placement')}
    ${bx('controller', 360, 108, 152, 54, 'controller-manager', 'Reconcile Desired State')}
    <line x1="527" y1="88" x2="564" y2="88" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="564" y="10" width="348" height="164" rx="10" fill="rgba(52,211,153,0.06)" stroke="var(--accent-2)" stroke-dasharray="4 3"/>
    <text x="738" y="28" text-anchor="middle" fill="var(--accent-2)" font-size="11.5" font-weight="800">WORKER NODE(S) (RUNS WORKLOADS)</text>
    ${bx('kubelet', 580, 40, 150, 54, 'kubelet', 'Node Pod Agent')}
    ${bx('kubeproxy', 748, 40, 150, 54, 'kube-proxy', 'Service IP/iptables')}
    ${bx('runtime', 580, 108, 318, 54, 'Container Runtime (containerd / CRI-O)', 'Runs App Pods & Containers (:8080)')}
  </svg>`;
  const cur = ARCH_NODES.find((x) => x.id === archId);
  document.getElementById('archInfo').innerHTML = `<strong>${cur.layer} · ${cur.lbl}</strong><span>${cur.desc}</span>`;
}

// --- 0B. Interactive Cluster -> Nodes -> Pods -> Containers Hierarchy ---
const CNP_MODES = [
  {
    id: 'healthy',
    lbl: 'Healthy Cluster (3 Nodes)',
    note: '<strong>1 Cluster → 3 Worker Nodes → 4 Pods:</strong> Scheduler spreads <code>web-api</code> Pods across Node 1, Node 2 &amp; Node 3 so a single VM outage cannot take the app down.',
    n2Down: false,
    nodes: [
      { name: 'Worker Node 1', ip: '10.128.0.11', pods: [{ n: 'web-api-1', ip: '10.24.1.5', c: 'api:8080' }, { n: 'redis-0', ip: '10.24.1.8', c: 'redis:6379' }] },
      { name: 'Worker Node 2', ip: '10.128.0.12', pods: [{ n: 'web-api-2', ip: '10.24.2.4', c: 'api:8080' }] },
      { name: 'Worker Node 3', ip: '10.128.0.13', pods: [{ n: 'web-api-3', ip: '10.24.3.7', c: 'api:8080' }] },
    ],
  },
  {
    id: 'nodedown',
    lbl: '⚠ Node 2 Crashes (Self-Healing)',
    note: '<strong>Self-Healing in Action:</strong> Node 2 stopped heartbeating! Controller Manager + Scheduler immediately reschedule <code>web-api-2</code> onto healthy <b>Node 3</b> with zero manual SSH.',
    n2Down: true,
    nodes: [
      { name: 'Worker Node 1', ip: '10.128.0.11', pods: [{ n: 'web-api-1', ip: '10.24.1.5', c: 'api:8080' }, { n: 'redis-0', ip: '10.24.1.8', c: 'redis:6379' }] },
      { name: 'Worker Node 2 (NotReady)', ip: '10.128.0.12', pods: [] },
      { name: 'Worker Node 3', ip: '10.128.0.13', pods: [{ n: 'web-api-3', ip: '10.24.3.7', c: 'api:8080' }, { n: 'web-api-2 (Healed)', ip: '10.24.3.9', c: 'api:8080', moved: true }] },
    ],
  },
  {
    id: 'scale6',
    lbl: '➕ Scale Deployment (6 Pods)',
    note: '<strong>Balanced Pod Scheduling:</strong> Scaling <code>replicas: 6</code> causes Scheduler to place 2 Pods per Node across all 3 Worker Nodes automatically.',
    n2Down: false,
    nodes: [
      { name: 'Worker Node 1', ip: '10.128.0.11', pods: [{ n: 'web-api-1', ip: '10.24.1.5', c: 'api:8080' }, { n: 'web-api-4', ip: '10.24.1.9', c: 'api:8080', moved: true }] },
      { name: 'Worker Node 2', ip: '10.128.0.12', pods: [{ n: 'web-api-2', ip: '10.24.2.4', c: 'api:8080' }, { n: 'web-api-5', ip: '10.24.2.8', c: 'api:8080', moved: true }] },
      { name: 'Worker Node 3', ip: '10.128.0.13', pods: [{ n: 'web-api-3', ip: '10.24.3.7', c: 'api:8080' }, { n: 'web-api-6', ip: '10.24.3.11', c: 'api:8080', moved: true }] },
    ],
  },
];
let cnpId = 'healthy';
function renderCnp() {
  document.getElementById('cnpTabs').innerHTML = CNP_MODES.map((m) => `<button type="button" class="seg-btn ${m.id === cnpId ? 'active' : ''}" data-id="${m.id}">${m.lbl}</button>`).join('');
  document.getElementById('cnpTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { cnpId = b.dataset.id; renderCnp(); }));
  const cur = CNP_MODES.find((m) => m.id === cnpId);
  const nodeBoxes = cur.nodes.map((nd, idx) => {
    const x = 22 + idx * 296;
    const isDown = idx === 1 && cur.n2Down;
    const stroke = isDown ? '#f472b6' : 'var(--accent-2)';
    const fill = isDown ? 'rgba(244,114,182,0.08)' : 'rgba(52,211,153,0.07)';
    const podSvgs = nd.pods.map((p, pi) => {
      const py = 102 + pi * 52;
      const pStroke = p.moved ? '#fbbf24' : 'var(--accent)';
      return `<rect x="${x + 12}" y="${py}" width="256" height="44" rx="7" fill="var(--surface)" stroke="${pStroke}" stroke-width="1.5"/>
        <text x="${x + 22}" y="${py + 18}" fill="${p.moved ? '#d97706' : 'var(--accent)'}" font-size="11" font-weight="800">Pod: ${p.n}</text>
        <text x="${x + 22}" y="${py + 34}" fill="var(--muted)" font-size="9.5">IP ${p.ip} · Container [${p.c}]</text>`;
    }).join('');
    const downLbl = isDown ? `<text x="${x + 140}" y="150" text-anchor="middle" fill="#f472b6" font-size="11.5" font-weight="800">Node Offline — Pods Evicted</text>` : '';
    return `<rect x="${x}" y="54" width="280" height="162" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
      <text x="${x + 12}" y="74" fill="${isDown ? '#f472b6' : 'var(--accent-2)'}" font-size="11.5" font-weight="800">${nd.name}</text>
      <text x="${x + 12}" y="90" fill="var(--muted)" font-size="9.5">${nd.ip} · kubelet + kube-proxy + containerd</text>
      ${podSvgs}${downLbl}`;
  }).join('');
  document.getElementById('cnpSvg').innerHTML = `<svg viewBox="0 0 920 228">
    <rect x="6" y="6" width="908" height="216" rx="12" fill="rgba(56,189,248,0.04)" stroke="var(--accent)" stroke-width="1.8" stroke-dasharray="5 3"/>
    <text x="22" y="28" fill="var(--accent)" font-size="12.5" font-weight="800">KUBERNETES CLUSTER</text>
    <rect x="215" y="13" width="680" height="28" rx="6" fill="rgba(56,189,248,0.12)" stroke="var(--accent)" stroke-width="1"/>
    <text x="555" y="31" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">Control Plane (API Server · etcd · Scheduler · Controller Manager) manages all Worker Nodes</text>
    ${nodeBoxes}
  </svg>`;
  document.getElementById('cnpMeta').innerHTML = cur.note;
}

const K_OBJS = [
  { grp: 'Objects', name: 'Pod', sub: 'Smallest Deployable Unit', desc: 'Wraps 1+ tightly coupled containers sharing network IP and storage volumes.' },
  { grp: 'Objects', name: 'Deployment', sub: 'Stateless Rollout Manager', desc: 'Manages ReplicaSets for zero-downtime rolling updates & instant rollbacks.' },
  { grp: 'Objects', name: 'Service & Ingress', sub: 'Stable Networking & L7 HTTP', desc: 'Service gives ephemeral Pods stable internal DNS/IP; Ingress routes external HTTP/HTTPS.' },
  { grp: 'Objects', name: 'ConfigMap & Secret', sub: 'Decoupled Config & Credentials', desc: 'Injects env configs & sensitive API tokens/passwords cleanly without baking into images.' },
  { grp: 'Objects', name: 'Persistent Volume (PV)', sub: 'Durable Cluster Storage', desc: 'Survives Pod restarts/crashes by decoupling data lifecycle from Pod containers.' },
  { grp: 'Benefits', name: 'Self-Healing', sub: 'Automatic Recovery', desc: 'Restarts crashed containers, replaces failed Pods, and reschedules if a node dies.' },
  { grp: 'Benefits', name: 'Automated Scaling', sub: 'HPA + Cluster Autoscaler', desc: 'Scales Pods horizontally on CPU/RAM/custom metrics and adds/removes cloud VMs.' },
  { grp: 'Benefits', name: 'Zero-Downtime Rollouts', sub: 'Surge + Instant Rollback', desc: 'Gradually swaps v1 → v2 pods cleanly and rolls back automatically on failed probes.' },
  { grp: 'Benefits', name: 'Cloud Portability', sub: 'Minikube ↔ GKE / EKS / AKS', desc: 'Identical YAML definitions run locally or across Google GKE, AWS EKS & Azure AKS.' },
];
let kObjGrp = 'All';
function renderKObjs() {
  document.getElementById('kObjTabs').innerHTML = ['All', 'Objects', 'Benefits'].map((g) => `<button type="button" class="seg-btn ${g === kObjGrp ? 'active' : ''}" data-g="${g}">${g}</button>`).join('');
  document.getElementById('kObjTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { kObjGrp = b.dataset.g; renderKObjs(); }));
  const list = kObjGrp === 'All' ? K_OBJS : K_OBJS.filter((o) => o.grp === kObjGrp);
  document.getElementById('kObjGrid').innerHTML = list.map((o) => `<div class="card"><strong>${o.name}</strong><code>${o.sub}</code><span>${o.desc}</span></div>`).join('');
}

// --- 1. Rollout Progression ---
const STAGES = [
  { id: 'pod', lbl: '1. Pod (01_pod.yaml)', pods: [{ n: 'web-api-pod', img: 'web-api:1.0.0', v2: false }], cmd: '$ kubectl apply -f 01_pod.yaml\n# Single ephemeral Pod—no self-healing if node restarts.' },
  { id: 'rs', lbl: '2. ReplicaSet (02_replicaset.yaml)', pods: [{ n: 'web-rs-a', img: '1.0.0', v2: false }, { n: 'web-rs-b', img: '1.0.0', v2: false }, { n: 'web-rs-c', img: '1.0.0', v2: false }], cmd: '$ kubectl apply -f 02_replicaset.yaml\n# Maintains replicas=3 automatically, but no rollout history.' },
  { id: 'dep', lbl: '3. Deployment (03_deployment.yaml)', pods: [{ n: 'dep-v1-1', img: '1.0.0', v2: false }, { n: 'dep-v1-2', img: '1.0.0', v2: false }, { n: 'dep-v1-3', img: '1.0.0', v2: false }], cmd: '$ kubectl apply -f 03_deployment.yaml\n$ kubectl rollout status deploy/web-api   # Revision 1 ready!' },
  { id: 'upd', lbl: '4. Rollout Update (04_rollout_update.yaml)', pods: [{ n: 'dep-v2-1', img: '2.0.0 (Rolling)', v2: true }, { n: 'dep-v2-2', img: '2.0.0', v2: true }, { n: 'dep-v2-3', img: '2.0.0', v2: true }], cmd: '$ kubectl apply -f 04_deployment_rollout_update.yaml\n$ kubectl set image deploy/web-api api=web-api:2.0.0\n# RollingUpdate (maxSurge: 1, maxUnavailable: 0) -> Revision 2!' },
  { id: 'rb', lbl: '5. Rollback (kubectl rollout undo)', pods: [{ n: 'dep-v1-1', img: '1.0.0 (Restored)', v2: false }, { n: 'dep-v1-2', img: '1.0.0 (Restored)', v2: false }, { n: 'dep-v1-3', img: '1.0.0 (Restored)', v2: false }], cmd: '$ kubectl rollout history deploy/web-api\n$ kubectl rollout undo deploy/web-api --to-revision=1\n# Zero-downtime instant revert to Revision 1!' },
];
let cur = 'dep';
document.getElementById('k8sSteps').innerHTML = STAGES.map((s) => `<button type="button" class="seg-btn ${s.id === 'dep' ? 'active' : ''}" data-id="${s.id}">${s.lbl}</button>`).join('');
document.getElementById('k8sSteps').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { cur = b.dataset.id; renderK8s(); }));
function renderK8s() {
  document.getElementById('k8sSteps').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === cur));
  const st = STAGES.find((x) => x.id === cur);
  document.getElementById('podsStage').innerHTML = st.pods.map((p) => `<div class="pod ${p.v2 ? 'v2' : ''}"><strong>${p.n}</strong><span>image: ${p.img} · Ready</span></div>`).join('');
  document.getElementById('k8sCmd').textContent = st.cmd;
}

// --- 2A & 2B. Services & HPA ---
let svcMode = 'ingress';
const SVC_MODES = [
  { id: 'clusterip', lbl: 'ClusterIP (Internal)', flow: 'Pod (inside cluster)\n   ↓ DNS: web-api-svc.default.svc.cluster.local:80\nClusterIP Virtual IP (10.96.42.10)\n   ↓ selector: app=web-api\nReady Pods (:8080) — NOT reachable externally!' },
  { id: 'nodeport', lbl: 'NodePort (:30080)', flow: 'External NodeIP:30080\n   ↓\nClusterIP Service (kube-proxy iptables)\n   ↓ selector: app=web-api\nReady Pods (:8080) — opens fixed port 30000-32767 on nodes.' },
  { id: 'lb', lbl: 'LoadBalancer', flow: 'Internet Traffic -> Cloud L4 Load Balancer (34.x.x.x:80)\n   ↓\nNodePort -> ClusterIP Service\n   ↓ selector: app=web-api\nReady Pods (:8080) — dedicated public IP per Service.' },
  { id: 'ingress', lbl: 'Ingress (HTTP L7)', flow: 'Client HTTPS (api.example.com/api)\n   ↓ TLS termination + Host/Path rules\nIngress Controller (NGINX / GKE)\n   ↓\nClusterIP Service (web-api-svc:80)\n   ↓ round-robin across Ready endpoints\nPods [web-api :8080] — 1 Cloud LB routes multiple services!' },
];
document.getElementById('svcTabs').innerHTML = SVC_MODES.map((s) => `<button type="button" class="seg-btn ${s.id === 'ingress' ? 'active' : ''}" data-id="${s.id}">${s.lbl}</button>`).join('');
document.getElementById('svcTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { svcMode = b.dataset.id; renderSvc(); }));
function renderSvc() {
  document.getElementById('svcTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === svcMode));
  document.getElementById('svcOut').textContent = SVC_MODES.find((s) => s.id === svcMode).flow;
}
function renderHpa() {
  const cpu = Number(document.getElementById('hpaCpu').value);
  document.getElementById('hpaCpuVal').textContent = `${cpu}%`;
  const curPods = 3, target = 70;
  const scaled = Math.max(2, Math.min(10, Math.ceil(curPods * (cpu / target))));
  document.getElementById('hpaPods').innerHTML = Array.from({ length: scaled }, (_, i) => `<div class="pod ${scaled > curPods ? 'v2' : ''}"><strong>web-api-${i + 1}</strong><span>CPU req: 200m · Ready</span></div>`).join('');
  document.getElementById('hpaMeta').innerHTML = `From baseline <code>3</code> pods at <code>${cpu}%</code> vs target <code>70%</code> → <code>desiredReplicas = ${scaled}</code> (clamped <code>[min=2, max=10]</code>).`;
}
document.getElementById('hpaCpu').addEventListener('input', renderHpa);

// --- 3. GKE Deep Dive (`gcloud container` + `kubectl`) ---
const GKE_STEPS = [
  {
    id: 'create',
    lbl: '1. Create Cluster (Autopilot/Standard)',
    cmd: '# Autopilot (Recommended: Google manages nodes, OS & scaling)\ngcloud container clusters create-auto prod-autopilot \\\n  --region=us-central1 --project=my-gcp-project\n\n# Standard (Manage Node Pools, GPUs & autoscaling bounds)\ngcloud container clusters create dev-std --zone=us-central1-a \\\n  --machine-type=e2-standard-4 --num-nodes=2 \\\n  --enable-autoscaling --min-nodes=1 --max-nodes=5',
    note: '<strong>Autopilot vs Standard:</strong> In <b>Autopilot</b>, you pay only per Pod CPU/RAM request and Google handles node provisioning, security patching, and node autoscaling. Pick <b>Standard</b> only when you need custom GPUs, spot pools, or host-level control.',
  },
  {
    id: 'creds',
    lbl: '2. Connect kubectl & Contexts',
    cmd: '# Fetch GKE API endpoint & OAuth credentials into ~/.kube/config\ngcloud container clusters get-credentials prod-autopilot \\\n  --region=us-central1 --project=my-gcp-project\n\n# Guard against applying dev YAML to prod!\nkubectl config current-context\nkubectl config use-context gke_my-gcp-project_us-central1_prod-autopilot',
    note: '<strong>Why <code>get-credentials</code> is Step #1 after creation:</strong> GKE uses short-lived GCP IAM OAuth tokens rather than static client certs. Always verify <code>kubectl config current-context</code> before running <code>kubectl apply</code>.',
  },
  {
    id: 'registry',
    lbl: '3. Artifact Registry Push',
    cmd: '# 1. Create Docker repo once\ngcloud artifacts repositories create web-apps \\\n  --repository-format=docker --location=us-central1\n\n# 2. Authenticate Docker CLI + push immutable version tag\ngcloud auth configure-docker us-central1-docker.pkg.dev\ndocker build -t us-central1-docker.pkg.dev/my-proj/web-apps/api:1.2.0 .\ndocker push us-central1-docker.pkg.dev/my-proj/web-apps/api:1.2.0',
    note: '<strong>Zero ImagePullBackOff on GKE:</strong> Nodes inside the same GCP project natively hold Artifact Registry read permissions via IAM, letting containerd pull private images cleanly without manual <code>imagePullSecrets</code>.',
  },
  {
    id: 'wi',
    lbl: '4. Workload Identity (Keyless IAM)',
    cmd: '# Bind Kubernetes ServiceAccount (KSA) -> GCP ServiceAccount (GSA)\ngcloud iam service-accounts add-iam-policy-binding \\\n  api-gsa@my-proj.iam.gserviceaccount.com \\\n  --role="roles/iam.workloadIdentityUser" \\\n  --member="serviceAccount:my-proj.svc.id.goog[prod/api-ksa]"\n\nkubectl annotate serviceaccount api-ksa -n prod \\\n  iam.gke.io/gcp-service-account=api-gsa@my-proj.iam.gserviceaccount.com',
    note: '<strong>No Static JSON Key Files!</strong> Workload Identity lets Pods call BigQuery, Cloud Storage, or Pub/Sub securely using temporary metadata tokens mapped directly to IAM roles.',
  },
  {
    id: 'debug',
    lbl: '5. GKE Ingress, Upgrades & Debug',
    cmd: '# Watch GKE provision an external GCP Cloud Load Balancer IP\nkubectl get svc,ingress -n prod -w\n\n# Debug Pending/CrashLoop pods & live node pressure\nkubectl top nodes && kubectl get events --sort-by=.lastTimestamp\n\n# Control-plane / node pool management via gcloud\ngcloud container clusters list\ngcloud container clusters upgrade prod-autopilot --region=us-central1',
    note: '<strong>Cloud Load Balancing & Diagnostics:</strong> Creating a <code>Service (LoadBalancer)</code> or <code>Ingress</code> automatically spins up a GCP Load Balancer (34.x.x.x). Use <code>kubectl get events --sort-by=.lastTimestamp</code> first when Autopilot scales up a new Pod.',
  },
];
let gkeId = 'create';
function renderGke() {
  document.getElementById('gkeTabs').innerHTML = GKE_STEPS.map((g) => `<button type="button" class="seg-btn ${g.id === gkeId ? 'active' : ''}" data-id="${g.id}">${g.lbl}</button>`).join('');
  document.getElementById('gkeTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { gkeId = b.dataset.id; renderGke(); }));
  document.getElementById('gkeSvg').innerHTML = `<svg viewBox="0 0 920 112">
    <rect x="8" y="14" width="165" height="82" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24"/><text x="90" y="45" text-anchor="middle" fill="#d97706" font-size="11.5" font-weight="800">gcloud + kubectl</text><text x="90" y="65" text-anchor="middle" fill="var(--muted)" font-size="10">get-credentials</text>
    <line x1="173" y1="55" x2="210" y2="55" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="210" y="14" width="215" height="82" rx="8" fill="rgba(56,189,248,0.14)" stroke="var(--accent)"/><text x="317" y="45" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="800">GKE Managed Control Plane</text><text x="317" y="65" text-anchor="middle" fill="var(--muted)" font-size="10">Google-managed API &amp; etcd</text>
    <line x1="425" y1="55" x2="462" y2="55" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="462" y="14" width="225" height="82" rx="8" fill="rgba(52,211,153,0.14)" stroke="var(--accent-2)"/><text x="574" y="45" text-anchor="middle" fill="var(--accent-2)" font-size="11.5" font-weight="800">Autopilot / Standard Nodes</text><text x="574" y="65" text-anchor="middle" fill="var(--muted)" font-size="10">Pods + KSA Workload Identity</text>
    <line x1="687" y1="55" x2="722" y2="55" stroke="var(--accent)" stroke-width="2"/>
    <rect x="722" y="14" width="190" height="82" rx="8" fill="rgba(244,114,182,0.12)" stroke="#f472b6"/><text x="817" y="45" text-anchor="middle" fill="#f472b6" font-size="11" font-weight="800">GCP Native Integrations</text><text x="817" y="65" text-anchor="middle" fill="var(--muted)" font-size="9.5">Artifact Registry · Cloud LB · IAM</text>
  </svg>`;
  const curG = GKE_STEPS.find((g) => g.id === gkeId);
  document.getElementById('gkeCmd').textContent = curG.cmd;
  document.getElementById('gkeNote').innerHTML = curG.note;
}

// --- 4. Searchable kubectl + GKE Cheat Sheet ---
const K_CMDS = [
  { fam: 'GKE', cmd: 'gcloud container clusters create-auto app --region=us-central1', use: 'Launch managed GKE Autopilot cluster billed per Pod request' },
  { fam: 'GKE', cmd: 'gcloud container clusters get-credentials app --region=us-central1', use: 'Configure kubectl context with short-lived GCP OAuth tokens' },
  { fam: 'GKE', cmd: 'gcloud auth configure-docker us-central1-docker.pkg.dev', use: 'Authenticate Docker push/pull with GCP Artifact Registry' },
  { fam: 'GKE', cmd: 'kubectl annotate sa api-ksa iam.gke.io/gcp-service-account=...', use: 'Bind Workload Identity so Pods call BigQuery/GCS without JSON keys' },
  { fam: 'Workloads', cmd: 'kubectl apply -f 03_deployment.yaml', use: 'Declaratively create or update resources from YAML' },
  { fam: 'Workloads', cmd: 'kubectl get pods,svc,deploy -o wide', use: 'Inspect Pods, Services, Node placements & IPs' },
  { fam: 'Workloads', cmd: 'kubectl rollout status/history/undo deploy/web-api', use: 'Monitor zero-downtime rollouts or revert revisions cleanly' },
  { fam: 'Debug', cmd: 'kubectl describe pod web-api-1 && kubectl get events', use: 'Inspect scheduler events, ImagePullBackOff & OOMKilled causes' },
  { fam: 'Debug', cmd: 'kubectl logs -f deploy/web-api --previous', use: 'Tail live logs (add --previous after CrashLoopBackOff)' },
  { fam: 'Debug', cmd: 'kubectl exec -it web-api-1 -- sh', use: 'Open interactive shell inside a running Pod container' },
  { fam: 'Debug', cmd: 'kubectl port-forward svc/web-api-svc 8080:80', use: 'Forward ClusterIP Service securely to localhost:8080' },
  { fam: 'Scale/Config', cmd: 'kubectl get hpa && kubectl top nodes && kubectl top pods', use: 'Inspect HPA scaling targets & live CPU/memory consumption' },
  { fam: 'Scale/Config', cmd: 'kubectl apply -k overlays/prod && helm upgrade --install ...', use: 'Apply environment Kustomize overlays or versioned Helm releases' },
];
let kFam = 'All';
document.getElementById('kTabs').innerHTML = ['All', 'GKE', 'Workloads', 'Debug', 'Scale/Config'].map((f) => `<button type="button" class="seg-btn ${f === 'All' ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
document.getElementById('kTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { kFam = b.dataset.f; renderKCmds(); }));
document.getElementById('kSearch').addEventListener('input', renderKCmds);
function renderKCmds() {
  document.getElementById('kTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.f === kFam));
  const q = document.getElementById('kSearch').value.trim().toLowerCase();
  const list = K_CMDS.filter((c) => (kFam === 'All' || c.fam === kFam) && (!q || c.cmd.toLowerCase().includes(q) || c.use.toLowerCase().includes(q)));
  document.getElementById('kGrid').innerHTML = list.map((c) => `<div class="card"><strong>${c.fam}</strong><code>${c.cmd}</code><span>${c.use}</span></div>`).join('');
}

const REPO = 'https://github.com/amirthaganeshp/kubernetes-fundamentals-lab/tree/main';
const BLOB = 'https://github.com/amirthaganeshp/kubernetes-fundamentals-lab/blob/main';
const MODS = [
  ['00.1 · Core Architecture, Objects & Benefits', 'Control Plane vs Worker Nodes, Key Objects & Self-Healing/Portability', `${BLOB}/00_kubectl_commands_basics/01_core_architecture_objects_and_benefits.md`],
  ['00 · YAML Anatomy & kubectl Cheat Sheet', '4-part YAML manifest template & core kubectl commands', `${REPO}/00_kubectl_commands_basics`],
  ['01 · Ordered YAML Rollout Ladder', '00_ns -> 01_pod -> 02_rs -> 03_dep -> 04_rollout -> 05_svc -> 06_ingress', `${REPO}/01_pods_deployments_services`],
  ['02 · Scaling, CronJobs & StatefulSets', '.md guide + HPA v2, CronJob & StatefulSet PVC manifests', `${REPO}/02_scaling_jobs_and_state`],
  ['03 · Kustomize Overlays & 04 · Helm', '.md guides + dev/prod Kustomize patches & Helm Chart.yaml', `${REPO}/03_kustomize_overlays`],
  ['05 · Manifest Security & Probe Audit', 'k8s_audit.py validating probes, limits & runAsNonRoot', `${REPO}/05_manifest_audit`],
  ['06 · Google Kubernetes Engine (GKE)', 'Autopilot vs Standard, get-credentials, Artifact Registry & Workload Identity', `${BLOB}/06_gke_google_kubernetes_engine/01_gke_clusters_registry_workload_identity.md`],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderArch();
renderCnp();
renderKObjs();
renderK8s();
renderSvc();
renderHpa();
renderGke();
renderKCmds();
