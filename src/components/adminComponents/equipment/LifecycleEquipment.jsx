import React, { useState, useEffect } from 'react';
// import './LifecycleEquipment.css';

const API_BASE = "http://localhost:3000"; // your running json-server

const LifecycleEquipment = () => {
  const [selectedEquipment, setSelectedEquipment] = useState('');
  const [lifecycleData, setLifecycleData] = useState([]);
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load equipment list from json-server
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/equipment`);
        if (!res.ok) throw new Error(`Load failed: ${res.status}`);
        const data = await res.json();
        const options = data.map(equip => ({
          id: equip.equipmentId,
          name: equip.equipmentDetails.equipmentName
        }));
        setEquipmentOptions(options);
      } catch (err) {
        console.error('Failed to load equipment:', err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleEquipmentChange = async (e) => {
    const selectedId = e.target.value;
    setSelectedEquipment(selectedId);

    try {
      const res = await fetch(`${API_BASE}/equipment`);
      if (!res.ok) throw new Error(`Load failed: ${res.status}`);
      const data = await res.json();

      const equipment = data.find(eq => eq.equipmentId === selectedId);
      if (equipment) {
        // Build lifecycle history: prefer existing LifeCycleHistory from DB
        const existingHistory = Array.isArray(equipment.equipmentDetails.LifeCycleHistory)
          ? equipment.equipmentDetails.LifeCycleHistory.slice()
          : [];

        // Installation entry derived from installationDate
        const installationDate = equipment.equipmentDetails.installationDate;
        const installEntry = installationDate
          ? { status: 'Installed', date: installationDate }
          : null;

        let history = [];

        if (installEntry) {
          // If existing history already starts with the same installation entry, don't duplicate
          if (
            existingHistory.length > 0 &&
            existingHistory[0].status === installEntry.status &&
            existingHistory[0].date === installEntry.date
          ) {
            history = existingHistory;
          } else {
            // Prepend installation entry to existing history
            history = [installEntry, ...existingHistory];
          }
        } else {
          history = existingHistory;
        }

        setLifecycleData(history);
      } else {
        setLifecycleData([]);
      }
    } catch (err) {
      console.error('Failed to load lifecycle data:', err.message);
      setLifecycleData([]);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'operational':
        return 'status-badge operational';
      case 'under maintenance':
        return 'status-badge under-maintenance';
      case 'decommissioned':
        return 'status-badge decommissioned';
      case 'installed':
        return 'status-badge installed';
      default:
        return 'status-badge';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="lifecycle-container">
      {loading ? (
        <div>Loading equipment...</div>
      ) : (
        <>
          <div className="search-section">
            <label htmlFor="equipment-select" className="form-label">
              Select Equipment:
            </label>
            <select
              id="equipment-select"
              className="form-select"
              value={selectedEquipment}
              onChange={handleEquipmentChange}
            >
              <option value="">Choose equipment...</option>
              {equipmentOptions.map(equip => (
                <option key={equip.id} value={equip.id}>
                  {equip.name}
                </option>
              ))}
            </select>
          </div>

          {selectedEquipment && (
            <div className="lifecycle-table-section">
              <h4>Lifecycle History for {equipmentOptions.find(eq => eq.id === selectedEquipment)?.name}</h4>
              {lifecycleData.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-striped table-bordered">
                    <thead>
                      <tr>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lifecycleData.map((entry, index) => (
                        <tr key={index}>
                          <td>
                            <span className={getStatusBadgeClass(entry.status)}>
                              {entry.status}
                            </span>
                          </td>
                          <td>{formatDate(entry.date)}</td>
                          <td>{formatTime(entry.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No lifecycle history available for this equipment.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default LifecycleEquipment;
