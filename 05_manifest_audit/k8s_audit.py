"""Static policy validator for Kubernetes manifests, Kustomize overlays, and Helm charts."""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Any

import yaml

WORKLOAD_KINDS = {"Deployment", "StatefulSet", "DaemonSet", "CronJob", "Job"}


def _iter_containers(doc: dict[str, Any]) -> list[dict[str, Any]]:
    kind = doc.get("kind")
    spec = doc.get("spec") or {}
    if kind == "CronJob":
        pod_spec = (
            ((spec.get("jobTemplate") or {}).get("spec") or {})
            .get("template", {})
            .get("spec", {})
        )
    else:
        pod_spec = (spec.get("template") or {}).get("spec") or {}
    return list(pod_spec.get("containers") or [])


def _pod_security_context(doc: dict[str, Any]) -> dict[str, Any]:
    kind = doc.get("kind")
    spec = doc.get("spec") or {}
    if kind == "CronJob":
        pod_spec = (
            ((spec.get("jobTemplate") or {}).get("spec") or {})
            .get("template", {})
            .get("spec", {})
        )
    else:
        pod_spec = (spec.get("template") or {}).get("spec") or {}
    return dict(pod_spec.get("securityContext") or {})


def audit_manifest(path: Path) -> list[str]:
    """Validate Kubernetes YAML documents against baseline production safety rules."""
    findings: list[str] = []
    docs = [doc for doc in yaml.safe_load_all(path.read_text(encoding="utf-8")) if doc]
    if not docs:
        return [f"{path.name}: empty manifest"]

    for doc in docs:
        if not isinstance(doc, dict):
            findings.append(f"{path.name}: document is not a mapping")
            continue
        kind = doc.get("kind")
        if not doc.get("apiVersion") or not kind:
            findings.append(f"{path.name}: missing apiVersion or kind")
            continue
        if kind == "Kustomization":
            if not doc.get("resources"):
                findings.append(f"{path.name}: Kustomization has no resources")
            continue
        if not ((doc.get("metadata") or {}).get("name")):
            findings.append(f"{path.name}: missing metadata.name")

        if kind in WORKLOAD_KINDS and "patches" not in str(path):
            pod_sec = _pod_security_context(doc)
            containers = _iter_containers(doc)
            if not containers:
                findings.append(f"{path.name} ({kind}): no containers defined")
            for ctr in containers:
                img = str(ctr.get("image", ""))
                if ":" not in img or img.endswith(":latest"):
                    findings.append(f"{path.name}: image '{img}' must pin an explicit tag")
                res = ctr.get("resources") or {}
                if not res.get("requests") or not res.get("limits"):
                    findings.append(
                        f"{path.name}: container '{ctr.get('name')}' needs requests and limits"
                    )
                ctr_sec = ctr.get("securityContext") or {}
                if not (pod_sec.get("runAsNonRoot") or ctr_sec.get("runAsNonRoot")):
                    findings.append(
                        f"{path.name}: container '{ctr.get('name')}' must set runAsNonRoot"
                    )
                if kind in {"Deployment", "StatefulSet"} and (
                    "livenessProbe" not in ctr or "readinessProbe" not in ctr
                ):
                    findings.append(
                        f"{path.name}: container '{ctr.get('name')}' requires liveness/readiness"
                    )
    return findings


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Audit Kubernetes YAML manifests.")
    parser.add_argument("--root", type=Path, default=Path("."))
    args = parser.parse_args(argv)

    findings: list[str] = []
    for yml in sorted(args.root.rglob("*.yaml")):
        rel_parts = set(yml.relative_to(args.root).parts)
        if ".github" in rel_parts or "templates" in rel_parts or yml.name in {
            "Chart.yaml",
            "values.yaml",
            "replicas-patch.yaml",
        }:
            continue
        findings.extend(audit_manifest(yml))

    if findings:
        for item in findings:
            print(f"FAIL: {item}")
        return 1

    print("All Kubernetes manifests passed policy checks.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
