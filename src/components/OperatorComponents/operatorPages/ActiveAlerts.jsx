import React, { useState, useEffect, useRef, useMemo } from "react";
import { Modal, Button, Card, Row, Col, Form, Alert } from "react-bootstrap";
import "./../../OperatorComponents/styles/Dashboard.css";

function ActiveAlerts() {
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [timeRangeFilter, setTimeRangeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [noteText, setNoteText] = useState("");
  const modalRef = useRef(null);
  const [alerts, setAlerts] = useState([]);
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEquip, setLoadingEquip] = useState(true);
  const [message, setMessage] = useState("");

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
      } finally {
        setLoadingEquip(false);
      }
    })();
  }, []);

  // 2) Generate alerts from equipment performance metrics
  const generateAlertsFromMetrics = (equipmentList) => {
    const generatedAlerts = [];
    equipmentList.forEach((equipment) => {
      const performanceMetrics = equipment.performanceMetrics || [];
      if (performanceMetrics.length === 0) return;

      const latestMetric = performanceMetrics[performanceMetrics.length - 1];
      const metrics = latestMetric.metrics || {};

      // Check thresholds
      const thresholds = {
        temperature: { warning: 85, critical: 95 },
        load: { warning: 90, critical: 100 },
        vibration: { warning: 5, critical: 7 },
      };

      const levels = {};
      let hasAlert = false;
      let highestSeverity = 'normal';

      Object.keys(metrics).forEach((metricKey) => {
        const value = metrics[metricKey];
        const t = thresholds[metricKey];
        if (t && value != null) {
          if (value > t.critical) {
            levels[metricKey] = 'critical';
            hasAlert = true;
            if (highestSeverity !== 'critical') highestSeverity = 'critical';
          } else if (value > t.warning) {
            levels[metricKey] = 'warning';
            hasAlert = true;
            if (highestSeverity === 'normal') highestSeverity = 'warning';
          } else {
            levels[metricKey] = 'normal';
          }
        }
      });

      if (hasAlert) {
        generatedAlerts.push({
          id: `${equipment.equipmentId}-${latestMetric.timestamp}`,
          equipmentId: equipment.equipmentId,
          recordId: equipment.id,
          equipmentName: equipment.equipmentDetails?.equipmentName || 'Unknown',
          category: equipment.equipmentDetails?.category || 'Unknown',
          timestamp: latestMetric.timestamp,
          severity: highestSeverity,
          status: 'open', // Active alerts are open
          metrics: {
            temperature: metrics.temperature || null,
            load: metrics.load || null,
            vibration: metrics.vibration || null,
          },
          levels: levels,
          notes: latestMetric.notes || null,
        });
      }
    });
    return generatedAlerts;
  };

  useEffect(() => {
    if (equipmentList.length === 0) return;
    const generatedAlerts = generateAlertsFromMetrics(equipmentList);
    setAlerts(generatedAlerts);
    setLoading(false);
  }, [equipmentList]);

  // 3) Real-time polling for alerts (every 10 seconds)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("http://localhost:3000/equipment");
        if (res.ok) {
          const data = await res.json();
          const generatedAlerts = generateAlertsFromMetrics(data);
          setAlerts(generatedAlerts);
        }
      } catch (err) {
        console.error("Failed to refresh alerts:", err);
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, []);



  // Filtered alerts based on filters (ACTIVE  are active alerts)
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      // Filter by severity
      if (severityFilter !== "ALL" && alert.severity?.toLowerCase() !== severityFilter.toLowerCase()) {
        return false;
      }
      // Filter by equipment
      if (equipmentFilter !== "ALL" && alert.equipmentId !== equipmentFilter) {
        return false;
      }
      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !alert.equipmentId.toLowerCase().includes(query) &&
          !alert.equipmentName.toLowerCase().includes(query) &&
          !alert.category.toLowerCase().includes(query)
        ) {
          return false;
        }
      }
      // Filter by time range
      if (timeRangeFilter !== "ALL") {
        const now = new Date();
        let timeLimit;
        if (timeRangeFilter === "5min") {
          timeLimit = new Date(now.getTime() - 5 * 60 * 1000);
        } else if (timeRangeFilter === "1hour") {
          timeLimit = new Date(now.getTime() - 60 * 60 * 1000);
        }
        const alertTime = new Date(alert.timestamp);
        if (alertTime < timeLimit) {
          return false;
        }
      }
      // Active alerts are those with status open or acknowledged
      return alert.status === "open" || alert.status === "acknowledged";
    });
  }, [alerts, severityFilter, equipmentFilter, searchQuery, timeRangeFilter]);



  const handleAcknowledge = (alertId) => {
    // Update local state
    setAlerts((prevAlerts) =>
      prevAlerts.map((alert) =>
        alert.id === alertId ? { ...alert, status: "acknowledged" } : alert
      )
    );
  };

  const handleResolve = (alertId) => {
    // Update local state
    setAlerts((prevAlerts) =>
      prevAlerts.map((alert) =>
        alert.id === alertId ? { ...alert, status: "resolved" } : alert
      )
    );
  };

  const handleAddNote = (alertId) => {
    setSelectedAlertId(alertId);
    setShowNoteModal(true);
  };

  const handleSaveNote = async () => {
    if (noteText.trim()) {
      try {
        // Get current alert
        const res = await fetch(`http://localhost:3000/alerts/${selectedAlertId}`);
        if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
        const currentAlert = await res.json();

        const existingNotes = Array.isArray(currentAlert.notes) ? currentAlert.notes : [];
        const newNotes = [
          ...existingNotes,
          {
            id: Date.now(),
            text: noteText,
            timestamp: new Date().toLocaleString(),
          },
        ];

        const updateRes = await fetch(`http://localhost:3000/alerts/${selectedAlertId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notes: newNotes }),
        });
        if (!updateRes.ok) throw new Error(`Update failed: ${updateRes.status}`);

        // Refresh alerts
        const refreshRes = await fetch("http://localhost:3000/alerts?_sort=timestamp&_order=desc");
        if (refreshRes.ok) {
          const data = await refreshRes.json();
          setAlerts(data);
        }

        setNoteText("");
        setShowNoteModal(false);
        setSelectedAlertId(null);
      } catch (err) {
        console.error(err);
        setMessage(`Could not save note: ${err.message}`);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowNoteModal(false);
    }
  };

  const getSeverityClass = (severity, status) => {
    if (status === "CLOSED") return "resolved";
    switch (severity) {
      case "CRITICAL":
        return "critical";
      case "WARNING":
        return "warning";
      case "NORMAL":
        return "normal";
      default:
        return "";
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "🚨";
      case "warning":
        return "⚠️";
      case "normal":
        return "ℹ️";
      default:
        return "ℹ️";
    }
  };

  return (
    <div className="container-fluid dashboard">
      <h2 className="mb-4">Active Alerts</h2>

      {/* Filters Panel */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3 align-items-end">
            <Col md={2}>
              <Form.Group>
                <Form.Label>Severity</Form.Label>
                <Form.Select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                >
                  <option value="ALL">All</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="WARNING">Warning</option>
                  <option value="NORMAL">Normal</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Equipment</Form.Label>
                {loadingEquip ? (
                  <div className="d-flex align-items-center gap-2">
                    <div className="spinner-border spinner-border-sm" role="status" />
                    <span>Loading equipment…</span>
                  </div>
                ) : (
                  <Form.Select
                    value={equipmentFilter}
                    onChange={(e) => setEquipmentFilter(e.target.value)}
                  >
                    <option value="ALL">All</option>
                    {equipmentList.map((eq) => (
                      <option key={eq.id} value={eq.equipmentId}>
                        {eq.equipmentDetails?.equipmentName ?? "(Unnamed)"} — {eq.equipmentId}
                      </option>
                    ))}
                  </Form.Select>
                )}
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Time Range</Form.Label>
                <Form.Select
                  value={timeRangeFilter}
                  onChange={(e) => setTimeRangeFilter(e.target.value)}
                >
                  <option value="ALL">All Time</option>
                  <option value="5min">Last 5 min</option>
                  <option value="1hour">Last hour</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search</Form.Label>
                <Form.Control style={{padding:".375rem 2.25rem .375rem .75rem"}}
                  type="text"
                  placeholder="Search alerts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Main Section */}
      <div className="mb-4">
        {filteredAlerts.map((alert) => (
          <Alert
            key={alert.id}
            variant={
              alert.status === "resolved"
                ? "secondary"
                : alert.severity?.toLowerCase() === "critical"
                ? "danger"
                : alert.severity?.toLowerCase() === "warning"
                ? "warning"
                : "info"
            }
            className="p-3 mb-3 border-start border-4"
            style={{
              borderLeftColor:
                alert.status === "resolved"
                  ? "#6c757d"
                  : alert.severity?.toLowerCase() === "critical"
                  ? "#dc3545"
                  : alert.severity?.toLowerCase() === "warning"
                  ? "#ffc107"
                  : "#0dcaf0"
            }}
          >
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div className="d-flex align-items-center">
                <span className="me-2 fs-5">{getSeverityIcon(alert.severity.toUpperCase())}</span>
                <span className="fw-bold">{alert.equipmentId} - {alert.category}</span>
              </div>
              <small className="text-muted">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </small>
            </div>
            <p className="mb-2">Alert for {alert.equipmentName}</p>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <small className="text-muted me-3">
                  Temperature: <strong>{alert.metrics?.temperature ?? "—"}</strong>
                </small>
                <small className="text-muted me-3">
                  Load: <strong>{alert.metrics?.load ?? "—"}</strong>
                </small>
                <small className="text-muted">
                  Vibration: <strong>{alert.metrics?.vibration ?? "—"}</strong>
                </small>
              </div>
              <div className="d-flex gap-2">
                {alert.status === "open" && (
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => handleAcknowledge(alert.id)}
                  >
                    Acknowledge
                  </Button>
                )}
                {alert.status !== "resolved" && (
                  <Button
                    variant="outline-success"
                    size="sm"
                    onClick={() => handleResolve(alert.id)}
                  >
                    {alert.status === "acknowledged" ? "Close" : "Resolve"}
                  </Button>
                )}
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handleAddNote(alert.id)}
                >
                  Add Note
                </Button>
              </div>
            </div>
            {alert.notes && Array.isArray(alert.notes) && alert.notes.length > 0 && (
              <div className="mt-3">
                <h6 className="mb-2 small fw-bold">Notes:</h6>
                {alert.notes.map((note) => (
                  <div key={note.id} className="border-start border-secondary ps-2 mb-2">
                    <p className="mb-1 small">{note.text}</p>
                    <small className="text-muted">{note.timestamp}</small>
                  </div>
                ))}
              </div>
            )}
          </Alert>
        ))}
        {filteredAlerts.length === 0 && (
          <Alert variant="info" className="text-center">
            No active alerts match the filters
          </Alert>
        )}
      </div>

          {/* Modal */}
          <Modal show={showNoteModal} onHide={() => setShowNoteModal(false)} centered>
            <Modal.Header closeButton>
              <Modal.Title>Add Note</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Control
                as="textarea"
                rows={4}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter your note here..."
                autoFocus
              />
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowNoteModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveNote}>
                Save Note
              </Button>
            </Modal.Footer>
          </Modal>
    </div>
  );
}

export default ActiveAlerts;
