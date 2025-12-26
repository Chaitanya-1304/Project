import React, { useEffect, useMemo, useState } from "react";

/** Category → metrics mapping (matches your database.json categories) */
const CATEGORY_METRICS = {
  Mechanical: ["temperature", "load", "vibration"],
  Electrical: ["temperature", "load"],
  Instrumentation: ["temperature"],
  Automation: ["temperature", "load"],
  "Heating & Cooling": ["temperature", "load"],
  "Safety & Utilization": ["temperature"],
};

/** Labels, units, and ranges */
const METRIC_LABELS = {
  temperature: {
    label: "Temperature",
    unit: "°C",
    min: -50,
    max: 200,
    step: 0.1,
  },
  load: { label: "Load", unit: "%", min: 0, max: 150, step: 1 },
  vibration: { label: "Vibration", unit: "mm/s", min: 0, max: 50, step: 0.01 },
};

/** Thresholds for live warning/critical indicators */
const THRESHOLDS = {
  temperature: { warning: 85, critical: 95 },
  load: { warning: 90, critical: 100 },
  vibration: { warning: 5, critical: 7 },
};

function decodeCategory(cat) {
  return String(cat).replaceAll("&amp;", "&");
}
function getLevel(metricKey, value) {
  const t = THRESHOLDS[metricKey];
  if (!t || value === "" || value == null || Number.isNaN(Number(value)))
    return "normal";
  const v = Number(value);
  if (v > t.critical) return "critical";
  if (v > t.warning) return "warning";
  return "normal";
}

export default function PerformanceMetrics() {
  const [equipmentList, setEquipmentList] = useState([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  const [metricsValues, setMetricsValues] = useState({});
  const [timestamp, setTimestamp] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [notes, setNotes] = useState("");

  const [loadingEquip, setLoadingEquip] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [alertType, setAlertType] = useState(null); // "success" | "danger" | null

  // 1) Load equipment list
  useEffect(() => {
    (async () => {
      try {
        setLoadingEquip(true);
        const res = await fetch("http://localhost:3000/equipment");
        if (!res.ok) throw new Error(`Failed to load equipment: ${res.status}`);
        const data = await res.json();
        setEquipmentList(data);
      } catch (err) {
        console.error(err);
        setMessage("Could not load equipment. Is json-server on port 3000?");
        setAlertType("danger");
      } finally {
        setLoadingEquip(false);
      }
    })();
  }, []);

  // 2) Set selected equipment by business ID (equipmentId)
  useEffect(() => {
    const eq = equipmentList.find((e) => e.equipmentId === selectedEquipmentId);
    setSelectedEquipment(eq || null);
  }, [selectedEquipmentId, equipmentList]);

  // 3) Applicable metrics from category
  const applicableMetrics = useMemo(() => {
    const cat = selectedEquipment?.equipmentDetails?.category;
    if (!cat) return [];
    return CATEGORY_METRICS[cat] || [];
  }, [selectedEquipment]);

  // 4) Reset metrics on category change (preserve existing values if still applicable)
  useEffect(() => {
    const next = {};
    applicableMetrics.forEach((m) => {
      next[m] = metricsValues[m] ?? "";
    });
    setMetricsValues(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applicableMetrics]);

  function handleMetricChange(metricKey, value) {
    setMetricsValues((prev) => ({ ...prev, [metricKey]: value }));
  }

  // 5) Validation
  const isFormValid = useMemo(() => {
    if (!selectedEquipment) return false;
    for (const m of applicableMetrics) {
      const v = metricsValues[m];
      if (v === "" || v === null) return false;
      const num = Number(v);
      if (Number.isNaN(num)) return false;
      const { min, max } = METRIC_LABELS[m];
      if (num < min || num > max) return false;
    }
    return Boolean(timestamp);
  }, [selectedEquipment, applicableMetrics, metricsValues, timestamp]);

  function toISO(dtLocal) {
    return dtLocal ? new Date(dtLocal).toISOString() : new Date().toISOString();
  }

  // 6) Save under equipment.performanceMetrics[]
  async function handleSave(e) {
    e.preventDefault();
    if (!isFormValid || !selectedEquipment) return;

    setSaving(true);
    setMessage("");
    setAlertType(null);

    const entry = {
      timestamp: toISO(timestamp),
      category: selectedEquipment.equipmentDetails.category,
      metrics: applicableMetrics.reduce((acc, m) => {
        acc[m] = Number(metricsValues[m]);
        return acc;
      }, {}),
      notes: notes?.trim() || undefined,
    };

    try {
      // Get latest equipment
      const resEq = await fetch(
        `http://localhost:3000/equipment/${selectedEquipment.id}`
      );
      if (!resEq.ok)
        throw new Error(`Load selected equipment failed: ${resEq.status}`);
      const current = await resEq.json();

      // Append log
      const existingLogs = Array.isArray(current.performanceMetrics)
        ? current.performanceMetrics
        : [];
      const nextLogs = [...existingLogs, entry];

      // Patch only nested field
      const patchRes = await fetch(
        `http://localhost:3000/equipment/${selectedEquipment.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ performanceMetrics: nextLogs }),
        }
      );
      if (!patchRes.ok) {
        const txt = await patchRes.text();
        throw new Error(`Save failed: ${patchRes.status} ${txt}`);
      }

      setMessage(
        `Saved metrics (${applicableMetrics.join(", ")}) for ${
          current.equipmentDetails?.equipmentName
        }.`
      );
      setAlertType("success");

      // Reset inputs (keep selection)
      setMetricsValues({});
      setTimestamp(new Date().toISOString().slice(0, 16));
      setNotes("");

      // Refresh local state
      const updated = { ...current, performanceMetrics: nextLogs };
      setSelectedEquipment(updated);
      setEquipmentList((prev) =>
        prev.map((eq) => (eq.id === current.id ? updated : eq))
      );
    } catch (err) {
      console.error(err);
      setMessage(`Could not save metrics: ${err.message}`);
      setAlertType("danger");
    } finally {
      setSaving(false);
    }
  }

  // Alert for the Admin
  function getLevel(metricKey, value) {
    const t = THRESHOLDS[metricKey];
    if (!t || value === "" || value == null || Number.isNaN(Number(value)))
      return "normal";
    const v = Number(value);
    if (v > t.critical) return "critical";
    if (v > t.warning) return "warning";
    return "normal";
  }

  // ...inside your component

  async function handleSave(e) {
    e.preventDefault();
    if (!isFormValid || !selectedEquipment) return;

    setSaving(true);
    setMessage("");
    setAlertType(null);

    const entry = {
      timestamp: toISO(timestamp),
      category: selectedEquipment.equipmentDetails.category,
      metrics: applicableMetrics.reduce((acc, m) => {
        acc[m] = Number(metricsValues[m]);
        return acc;
      }, {}),
      notes: notes?.trim() || undefined,
    };

    try {
      // 1) Fetch latest equipment record
      const resEq = await fetch(
        `http://localhost:3000/equipment/${selectedEquipment.id}`
      );
      if (!resEq.ok)
        throw new Error(`Load selected equipment failed: ${resEq.status}`);
      const current = await resEq.json();

      // 2) Append performanceMetrics entry locally
      const existingLogs = Array.isArray(current.performanceMetrics)
        ? current.performanceMetrics
        : [];
      const nextLogs = [...existingLogs, entry];

      // 3) PATCH nested array under equipment
      const patchRes = await fetch(
        `http://localhost:3000/equipment/${selectedEquipment.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ performanceMetrics: nextLogs }),
        }
      );
      if (!patchRes.ok) {
        const txt = await patchRes.text();
        throw new Error(`Save failed: ${patchRes.status} ${txt}`);
      }

      // ✅ UI success for operator save
      setMessage(
        `Saved metrics for ${current.equipmentDetails?.equipmentName}.`
      );
      setAlertType("success");

      // Reset inputs (keep selection)
      setMetricsValues({});
      setTimestamp(new Date().toISOString().slice(0, 16));
      setNotes("");

      // Refresh selected equipment in state
      const updated = { ...current, performanceMetrics: nextLogs };
      setSelectedEquipment(updated);
      setEquipmentList((prev) =>
        prev.map((eq) => (eq.id === current.id ? updated : eq))
      );

      // 4) 🔔 Evaluate thresholds and trigger admin alert if needed
      const levelsByMetric = applicableMetrics.reduce((acc, m) => {
        acc[m] = getLevel(m, entry.metrics[m]);
        return acc;
      }, {});

      const triggeredMetrics = Object.entries(levelsByMetric).filter(
        ([_, lvl]) => lvl === "warning" || lvl === "critical"
      );

      if (triggeredMetrics.length > 0) {
        const highestSeverity = triggeredMetrics.some(
          ([_, lvl]) => lvl === "critical"
        )
          ? "critical"
          : "warning";

        // Optional: de-duplication — skip alert if same severity occurred in last 10 min
        const lastAlertRes = await fetch(
          `http://localhost:3000/alerts?equipmentId=${encodeURIComponent(
            current.equipmentId
          )}&_sort=timestamp&_order=desc&_limit=1`
        );
        let skip = false;
        if (lastAlertRes.ok) {
          const lastAlerts = await lastAlertRes.json();
          if (lastAlerts.length > 0) {
            const last = lastAlerts[0];
            const lastTs = new Date(last.timestamp).getTime();
            const thisTs = new Date(entry.timestamp).getTime();
            const within10Min = thisTs - lastTs < 10 * 60 * 1000;
            if (
              within10Min &&
              last.severity === highestSeverity &&
              last.status === "open"
            ) {
              skip = true;
            }
          }
        }

        if (!skip) {
          const alertPayload = {
            equipmentId: current.equipmentId,
            recordId: current.id, // json-server id of equipment
            equipmentName: current.equipmentDetails?.equipmentName,
            category: current.equipmentDetails?.category,
            timestamp: entry.timestamp,
            severity: highestSeverity, // "warning" | "critical"
            status: "open", // "open" | "acknowledged" | "resolved"
            metrics: {
              // include all three so Admin can see the context
              temperature: entry.metrics.temperature ?? null,
              load: entry.metrics.load ?? null,
              vibration: entry.metrics.vibration ?? null,
            },
            levels: levelsByMetric, // { temperature: "warning", ... }
            notes: entry.notes || undefined,
          };

          const alertRes = await fetch("http://localhost:3000/alerts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(alertPayload),
          });

          if (!alertRes.ok) {
            const txt = await alertRes.text();
            console.warn(`Alert POST failed: ${alertRes.status} ${txt}`);
            // We don't block operator save if alert failed to create
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMessage(`Could not save metrics: ${err.message}`);
      setAlertType("danger");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container my-4">
      <h2 className="mb-3">Performance Metrics</h2>

      {/* Alert message */}
      {message && (
        <div
          className={`alert alert-${
            alertType ?? "secondary"
          } d-flex align-items-center`}
          role="alert"
        >
          <div>{message}</div>
        </div>
      )}

      {/* Equipment selection */}
      <div className="card mb-3">
        <div className="card-body">
          <label htmlFor="equipment-select" className="form-label fw-semibold">
            Equipment
          </label>

          {loadingEquip ? (
            <div className="d-flex align-items-center gap-2">
              <div className="spinner-border spinner-border-sm" role="status" />
              <span>Loading equipment…</span>
            </div>
          ) : (
            <select
              id="equipment-select"
              className="form-select"
              value={selectedEquipmentId}
              onChange={(e) => setSelectedEquipmentId(e.target.value)}
            >
              <option value="">-- Select equipment --</option>
              {equipmentList.map((e) => (
                <option key={e.id} value={e.equipmentId}>
                  {e.equipmentDetails?.equipmentName ?? "(Unnamed)"} —{" "}
                  {e.equipmentId}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Selected equipment details */}
      {selectedEquipment && (
        <div className="card mb-3">
          <div className="card-body">
            <ul className="list-group list-group-flush">
              <li className="list-group-item">
                <span className="fw-semibold">Equipment ID:</span>{" "}
                {selectedEquipment.equipmentId}
              </li>
              <li className="list-group-item">
                <span className="fw-semibold">Category:</span>{" "}
                {decodeCategory(selectedEquipment.equipmentDetails.category)}
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Metrics form */}

      {selectedEquipment && (
        <form onSubmit={handleSave}>
          <div className="card mb-3">
            <div className="card-header fw-semibold">Enter Metrics</div>
            <div className="card-body">
              {/* Metric inputs */}
              {applicableMetrics.length === 0 ? (
                <p className="text-muted mb-0">
                  No metrics defined for category:{" "}
                  {decodeCategory(selectedEquipment.equipmentDetails.category)}
                </p>
              ) : (
                <div className="row g-3">
                  {applicableMetrics.map((m) => {
                    const cfg = METRIC_LABELS[m];
                    const level = getLevel(m, metricsValues[m]);

                    // ✅ Bootstrap subtle color mapping:
                    // normal → secondary subtle (or no special style)
                    // warning → yellow-200 → bg-warning-subtle + text-warning
                    // critical → red-200 → bg-danger-subtle + text-danger
                    const levelBadgeClass =
                      level === "critical"
                        ? "badge bg-danger-subtle text-danger"
                        : level === "warning"
                        ? "badge bg-warning-subtle text-warning"
                        : "badge bg-success-subtle text-success"; // mapping your "secondary -> green-200" request to success subtle

                    const inputClass =
                      "form-control " +
                      (level === "critical"
                        ? "bg-danger-subtle"
                        : level === "warning"
                        ? "bg-warning-subtle"
                        : "bg-success-subtle"); // use subtle green for normal per your mapping

                    return (
                      <div className="col-md-4" key={m}>
                        <label
                          htmlFor={`metric-${m}`}
                          className="form-label fw-semibold"
                        >
                          {cfg.label} ({cfg.unit})
                        </label>
                        <div className="input-group">
                          <input
                            id={`metric-${m}`}
                            type="number"
                            className={inputClass}
                            value={metricsValues[m] ?? ""}
                            onChange={(e) =>
                              handleMetricChange(m, e.target.value)
                            }
                            min={cfg.min}
                            max={cfg.max}
                            step={cfg.step}
                            placeholder={
                              m === "temperature"
                                ? "e.g., 70.0"
                                : m === "load"
                                ? "e.g., 60"
                                : "e.g., 1.2"
                            }
                            required
                          />
                          <span
                            className={`input-group-text ${levelBadgeClass}`}
                          >
                            {level.toUpperCase()}
                          </span>
                        </div>

                        <small style={{ marginLeft: 8 }}>
                          Range: {cfg.min} – {cfg.max}
                          {cfg.unit}
                        </small>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Timestamp */}
              <div className="mt-3">
                <label htmlFor="metrics-ts" className="form-label fw-semibold">
                  Timestamp
                </label>
                <input
                  id="metrics-ts"
                  type="datetime-local"
                  className="form-control"
                  value={timestamp}
                  onChange={(e) => setTimestamp(e.target.value)}
                  required
                />
              </div>

              {/* Notes */}
              <div className="mt-3">
                <label
                  htmlFor="metrics-notes"
                  className="form-label fw-semibold"
                >
                  Notes (optional)
                </label>
                <textarea
                  id="metrics-notes"
                  className="form-control"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Observations, anomalies, ambient conditions, etc."
                />
              </div>
            </div>

            <div className="card-footer d-flex justify-content-end">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isFormValid || saving}
              >
                {saving && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                  />
                )}
                Save Metrics
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Recent logs */}

      {selectedEquipment &&
        Array.isArray(selectedEquipment.performanceMetrics) && (
          <div className="card">
            <div className="card-header fw-semibold">Logs</div>
            <div className="card-body p-0">
              {selectedEquipment.performanceMetrics.length === 0 ? (
                <p className="p-3 text-muted mb-0">No logs yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-sm mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Temperature (°C)</th>
                        <th>Load (%)</th>
                        <th>Vibration (mm/s)</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...selectedEquipment.performanceMetrics]
                        .slice(-10)
                        .reverse()
                        .map((log, idx) => {
                          const dt = new Date(log.timestamp);
                          const date = dt.toLocaleDateString();
                          const time = dt.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          });

                          // Optional badges for severity based on thresholds
                          const tempLevel =
                            log.metrics?.temperature != null
                              ? getLevel("temperature", log.metrics.temperature)
                              : null;
                          const loadLevel =
                            log.metrics?.load != null
                              ? getLevel("load", log.metrics.load)
                              : null;
                          const vibLevel =
                            log.metrics?.vibration != null
                              ? getLevel("vibration", log.metrics.vibration)
                              : null;

                          const badgeClass = (lvl) =>
                            lvl === "critical"
                              ? "badge bg-danger-subtle text-danger ms-2"
                              : lvl === "warning"
                              ? "badge text-warning bg-warning-subtle ms-2"
                              : "badge text-success bg-success-subtle ms-2";

                          return (
                            <tr key={idx}>
                              <td>{date}</td>
                              <td>{time}</td>
                              <td>
                                {log.metrics?.temperature ?? "—"}
                                {tempLevel && (
                                  <span className={badgeClass(tempLevel)}>
                                    {tempLevel}
                                  </span>
                                )}
                              </td>
                              <td>
                                {log.metrics?.load ?? "—"}
                                {loadLevel && (
                                  <span className={badgeClass(loadLevel)}>
                                    {loadLevel}
                                  </span>
                                )}
                              </td>
                              <td>
                                {log.metrics?.vibration ?? "—"}
                                {vibLevel && (
                                  <span className={badgeClass(vibLevel)}>
                                    {vibLevel}
                                  </span>
                                )}
                              </td>
                              <td>{log.notes ?? "—"}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
}
