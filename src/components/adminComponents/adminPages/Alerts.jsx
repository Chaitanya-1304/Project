import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("all"); // all | warning | critical
  const navigate = useNavigate();

  async function loadAlerts() {
    try {
      setLoading(true);
      const res = await fetch(
        "http://localhost:3000/alerts?_sort=timestamp&_order=desc"
      );
      if (!res.ok) throw new Error(`Failed to fetch alerts: ${res.status}`);
      const data = await res.json();
      setAlerts(data);
    } catch (err) {
      console.error(err);
      setMessage(`Could not load alerts: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();
    const timer = setInterval(loadAlerts, 10_000); // poll every 10s
    return () => clearInterval(timer);
  }, []);

  async function updateAlert(id, patch) {
    try {
      const res = await fetch(`http://localhost:3000/alerts/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error(`Update failed: ${res.status}`);
      // Refresh
      await loadAlerts();
    } catch (err) {
      console.error(err);
      setMessage(`Could not update alert: ${err.message}`);
    }
  }

  async function acknowledgeAndGoToSchedule(alert) {
    try {
      const res = await fetch(`http://localhost:3000/alerts/${alert.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "acknowledged" }),
      });
      if (!res.ok) throw new Error(`Update failed: ${res.status}`);
      // Refresh alerts in the Admin list
      await loadAlerts();
    } catch (err) {
      console.error(err);
      setMessage(`Could not update alert: ${err.message}`);
    }

    navigate("/admin/maintenance");
  }

  function badgeClassForSeverity(s) {
    return s === "critical"
      ? "badge text-danger bg-danger-subtle"
      : s === "warning"
      ? "badge text-warning bg-warning-subtle"
      : "badge text-success bg-success-subtle";
  }

  const visibleAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const severityOk =
        filterSeverity === "all" ? true : a.severity === filterSeverity;
      return a.status === "open" && severityOk;
    });
  }, [alerts, filterSeverity]);

  return (
    <div className="container my-4">
      {message && <div className="alert alert-danger">{message}</div>}

      <div className="card shadow-sm">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Alerts</span>
          <div className="d-flex align-items-center gap-2">
            <div
              className="btn-group"
              role="group"
              aria-label="Filter severity"
            >
              <button
                className={`btn btn-outline-secondary btn-sm ${
                  filterSeverity === "all" ? "active" : ""
                }`}
                onClick={() => setFilterSeverity("all")}
                title="Show all"
              >
                All
              </button>
              <button
                className={`btn btn-outline-warning btn-sm ${
                  filterSeverity === "warning" ? "active" : ""
                }`}
                onClick={() => setFilterSeverity("warning")}
                title="Show warnings"
              >
                Warning
              </button>
              <button
                className={`btn btn-outline-danger btn-sm ${
                  filterSeverity === "critical" ? "active" : ""
                }`}
                onClick={() => setFilterSeverity("critical")}
                title="Show critical"
              >
                Critical
              </button>
            </div>
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={loadAlerts}
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="card-body p-0">
          {loading ? (
            <div className="p-4 d-flex align-items-center gap-2">
              <div className="spinner-border spinner-border-sm" role="status" />
              <span>Loading…</span>
            </div>
          ) : visibleAlerts.length === 0 ? (
            <div className="p-5 text-center text-muted">
              {/* Optional: Bootstrap Icons */}
              {/* <i className="bi bi-bell-slash fs-2 d-block mb-2"></i> */}
              <div className="fs-5">No open alerts</div>
              <div className="small">
                You’re all caught up. Try refreshing or changing filters.
              </div>
            </div>
          ) : (
            <div className="table-responsive" style={{ maxHeight: 520 }}>
              <table className="table table-striped table-hover table-borderless align-middle mb-0">
                <thead className="table-light" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th style={{ width: "17%" }}>Equipment</th>
                    <th style={{ width: "12%" }}>Category</th>
                    <th style={{ width: "10%" }}>Severity</th>
                    <th style={{ width: "12%" }}>Temperature</th>
                    <th style={{ width: "12%" }}>Load</th>
                    <th style={{ width: "12%" }}>Vibration</th>
                    <th style={{ width: "15%" }} className="text-end">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAlerts.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="fw-semibold">{a.equipmentName}</div>
                        <div className="text-muted small">{a.equipmentId}</div>
                      </td>

                      <td>{String(a.category).replaceAll("&amp;", "&")}</td>

                      <td>
                        <span className={badgeClassForSeverity(a.severity)}>
                          {a.severity}
                        </span>
                      </td>

                      <td>
                        {a.metrics?.temperature ?? "—"}
                        {a.levels?.temperature && (
                          <span
                            className={
                              "ms-2 badge " +
                              (a.levels.temperature === "critical"
                                ? "text-danger bg-danger-subtle"
                                : a.levels.temperature === "warning"
                                ? "text-warning bg-warning-subtle"
                                : "text-success bg-success-subtle")
                            }
                          >
                            {a.levels.temperature}
                          </span>
                        )}
                      </td>

                      <td>
                        {a.metrics?.load ?? "—"}
                        {a.levels?.load && (
                          <span
                            className={
                              "ms-2 badge " +
                              (a.levels.load === "critical"
                                ? "text-danger bg-danger-subtle"
                                : a.levels.load === "warning"
                                ? "text-warning bg-warning-subtle"
                                : "text-success bg-success-subtle")
                            }
                          >
                            {a.levels.load}
                          </span>
                        )}
                      </td>

                      <td>
                        {a.metrics?.vibration ?? "—"}
                        {a.levels?.vibration && (
                          <span
                            className={
                              "ms-2 badge " +
                              (a.levels.vibration === "critical"
                                ? "text-danger bg-danger-subtle"
                                : a.levels.vibration === "warning"
                                ? "text-warning bg-warning-subtle"
                                : "text-success bg-success-subtle")
                            }
                          >
                            {a.levels.vibration}
                          </span>
                        )}
                      </td>

                      <td className="text-end text-nowrap">
                        <button
                          className="btn btn-outline-secondary btn-sm me-2"
                          onClick={() => acknowledgeAndGoToSchedule(a)} // pass full alert, not a.id
                          title="Acknowledge and schedule maintenance"
                        >
                          Schedule Maintenance
                        </button>
                        <button
                          className="btn btn-outline-success btn-sm"
                          onClick={() =>
                            updateAlert(a.id, { status: "resolved" })
                          }
                          title="Mark as resolved"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
