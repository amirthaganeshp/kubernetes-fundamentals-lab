const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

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

let svcMode = 'ingress';
const SVC_MODES = [
  { id: 'clusterip', lbl: 'ClusterIP (Internal)', flow: 'Pod (inside cluster)\n   ↓ DNS: web-api-svc.default.svc.cluster.local:80\nClusterIP Virtual IP (10.96.42.10)\n   ↓ selector: app=web-api\nReady Pods (:8080) — NOT reachable externally!' },
  { id: 'nodeport', lbl: 'NodePort (:30080)', flow: 'External NodeIP:30080\n   ↓\nClusterIP Service (kube-proxy iptables)\n   ↓ selector: app=web-api\nReady Pods (:8080) — opens fixed port 30000-32767 on every node.' },
  { id: 'lb', lbl: 'LoadBalancer', flow: 'Internet Traffic -> Cloud L4 Load Balancer (34.x.x.x:80)\n   ↓\nNodePort -> ClusterIP Service\n   ↓ selector: app=web-api\nReady Pods (:8080) — dedicated public IP per Service.' },
  { id: 'ingress', lbl: 'Ingress (HTTP L7)', flow: 'Client HTTPS (api.example.com/api)\n   ↓ TLS termination + Host/Path rules\nIngress Controller (NGINX / GKE)\n   ↓\nClusterIP Service (web-api-svc:80)\n   ↓ round-robin across Ready endpoints\nPods [web-api :8080] — 1 LoadBalancer routes dozens of services!' },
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
  const raw = Math.ceil(curPods * (cpu / target));
  const scaled = Math.max(2, Math.min(10, raw));
  document.getElementById('hpaPods').innerHTML = Array.from({ length: scaled }, (_, i) => `<div class="pod ${scaled > curPods ? 'v2' : ''}"><strong>web-api-${i + 1}</strong><span>CPU req: 200m · Ready</span></div>`).join('');
  document.getElementById('hpaMeta').innerHTML = `From baseline <code>3</code> pods at <code>${cpu}%</code> vs target <code>70%</code> → <code>desiredReplicas = ${scaled}</code> (clamped <code>[min=2, max=10]</code>).`;
}
document.getElementById('hpaCpu').addEventListener('input', renderHpa);

const K_CMDS = [
  { fam: 'Workloads', cmd: 'kubectl apply -f 03_deployment.yaml', use: 'Declaratively create or update resources from YAML' },
  { fam: 'Workloads', cmd: 'kubectl get pods,svc,deploy -o wide', use: 'Inspect Pods, Services, Node placements & IPs' },
  { fam: 'Workloads', cmd: 'kubectl rollout status/history/undo deploy/web-api', use: 'Monitor zero-downtime rollouts or revert revisions' },
  { fam: 'Debug', cmd: 'kubectl describe pod web-api-1', use: 'Check scheduler events, ImagePullBackOff & OOM reasons' },
  { fam: 'Debug', cmd: 'kubectl logs -f deploy/web-api --previous', use: 'Tail live logs (add --previous after CrashLoopBackOff)' },
  { fam: 'Debug', cmd: 'kubectl exec -it web-api-1 -- sh', use: 'Open interactive shell inside a running Pod container' },
  { fam: 'Debug', cmd: 'kubectl port-forward svc/web-api-svc 8080:80', use: 'Forward ClusterIP Service securely to localhost:8080' },
  { fam: 'Scale/Config', cmd: 'kubectl get hpa && kubectl top pods', use: 'Inspect HPA targets and live CPU/memory metrics' },
  { fam: 'Scale/Config', cmd: 'kubectl apply -k overlays/prod', use: 'Render & apply environment Kustomize overlay cleanly' },
  { fam: 'Scale/Config', cmd: 'helm upgrade --install api ./charts/web-api', use: 'Deploy or atomically upgrade a versioned Helm chart' },
];
let kFam = 'All';
document.getElementById('kTabs').innerHTML = ['All', 'Workloads', 'Debug', 'Scale/Config'].map((f) => `<button type="button" class="seg-btn ${f === 'All' ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
document.getElementById('kTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { kFam = b.dataset.f; renderKCmds(); }));
document.getElementById('kSearch').addEventListener('input', renderKCmds);
function renderKCmds() {
  document.getElementById('kTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.f === kFam));
  const q = document.getElementById('kSearch').value.trim().toLowerCase();
  const list = K_CMDS.filter((c) => (kFam === 'All' || c.fam === kFam) && (!q || c.cmd.toLowerCase().includes(q) || c.use.toLowerCase().includes(q)));
  document.getElementById('kGrid').innerHTML = list.map((c) => `<div class="card"><strong>${c.fam}</strong><code>${c.cmd}</code><span>${c.use}</span></div>`).join('');
}

const REPO = 'https://github.com/amirthaganeshp/kubernetes-fundamentals-lab/tree/main';
const MODS = [
  ['00_kubectl_commands_basics', 'README + manifest_template.yaml: 4-part YAML anatomy & kubectl cheat sheet'],
  ['01_pods_deployments_services', 'Ordered YAML ladder: 00_ns -> 01_pod -> 02_rs -> 03_dep -> 04_rollout -> 05_svc -> 06_ingress'],
  ['02_scaling_jobs_and_state', '.md guide + HPA autoscaling/v2, CronJob, StatefulSet + PVC'],
  ['03_kustomize_overlays', '.md guide + Base + dev/prod replica & resource overlays'],
  ['04_helm_chart_basics', '.md guide + Parameterized Chart.yaml + values.yaml + templates'],
  ['05_manifest_audit', '.md guide + k8s_audit.py checking probes, limits & runAsNonRoot'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderK8s();
renderSvc();
renderHpa();
renderKCmds();
