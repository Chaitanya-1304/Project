// src/hooks/useStateWizard.js
import { useState, useEffect } from "react";
import axios from "axios";

export default function useStateWizard() {
  const API_BASE = "http://localhost:3000";

  const [equipmentData, setEquipmentData] = useState({
    eqName: "",
    category: "",
    installDt: "",
    eqstatus: "",
    eqModel: "",
    eqWt: "",
    eqPow: "",
    capacity: "",
  });

  const [vendorData, setVendorData] = useState({
    vendorID: "",
    vendorName: "",
    vendorEmail: "",
  });

  const [vendors, setVendors] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [eqId, setEqId] = useState("");

  // Load vendors and equipment from API on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);

        const vendorsRes = await axios.get(`${API_BASE}/vendors`, {
          timeout: 8000,
        });
        const rawVendors = Array.isArray(vendorsRes.data)
          ? vendorsRes.data
          : [];
        const list = rawVendors
          .map((item) => ({
            vendorId: item.vendorId ?? item.id ?? item.code,
            vendorName: item.vendorName ?? item.name ?? item.title,
            contactEmail:
              item.contactEmail ??
              item.email ??
              item.mail ??
              item.emailId ??
              "",
          }))
          .filter((v) => v.vendorId && v.vendorName);

        const equipmentRes = await axios.get(`${API_BASE}/equipment`, {
          timeout: 8000,
        });
        const rawEquipment = Array.isArray(equipmentRes.data)
          ? equipmentRes.data
          : [];

        if (active) {
          setVendors(list);
          setEquipment(rawEquipment);
          setError(null);
        }
      } catch (e) {
        if (active) setError(e);
        console.error("Failed to load data:", e);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const categoryMap = {
    Mechanical: "MECH",
    Electrical: "ELEC",
    Instrumentation: "INST",
    Automation: "AUTO",
    "Heating & Cooling": "HTCL",
    "Safety & Utilization": "SAFE",
  };

  /** Robust Equipment ID:
   * Format: EQ-{CAT}-{YYYY}-{SEQ}
   * - CAT: categoryMap code or GEN
   * - YYYY: install year
   * - SEQ: starts at 1001 for first record, increments per category+year
   */
  const generateEquipID = () => {
    if (!equipmentData.installDt || !equipmentData.category) {
      throw new Error(
        "Installation date and category are required to generate equipment ID"
      );
    }

    const installDate = new Date(equipmentData.installDt);
    if (isNaN(installDate.getTime()))
      throw new Error("Invalid installation date");

    const prefix = "EQ";
    const year = installDate.getFullYear();
    const categoryCode = categoryMap[equipmentData.category] ?? "GEN";

    const matching = equipment.filter((eq) => {
      const id = String(eq?.equipmentId ?? "");
      const parts = id.split("-");
      return (
        parts.length === 4 &&
        parts[1] === categoryCode &&
        parts[2] === String(year)
      );
    });

    let maxSeq = 1000;
    for (const eq of matching) {
      const parts = String(eq?.equipmentId ?? "").split("-");
      const seq = parseInt(parts[3], 10);
      if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq;
    }
    const nextSeq = maxSeq + 1;
    return `${prefix}-${categoryCode}-${year}-${nextSeq}`;
  };

  const resetWizard = () => {
    setEquipmentData({
      eqName: "",
      category: "",
      installDt: "",
      eqstatus: "",
      eqModel: "",
      eqWt: "",
      eqPow: "",
      capacity: "",
    });
    setVendorData({ vendorID: "", vendorName: "", vendorEmail: "" });
    setEqId("");
  };

  const addEquipment = async (newEquipment) => {
    try {
      const existing = equipment.find(
        (eq) => eq.equipmentId === newEquipment.equipmentId
      );
      if (existing) {
        console.warn(
          "Equipment already exists; skipping:",
          newEquipment.equipmentId
        );
        return;
      }
      const response = await axios.post(`${API_BASE}/equipment`, newEquipment);
      setEquipment((prev) => [...prev, response.data ?? newEquipment]);
    } catch (error) {
      console.error(
        "Failed to add equipment to API, falling back to localStorage:",
        error
      );
      setEquipment((prev) => {
        const current = Array.isArray(prev) ? prev : [];
        const exists = current.some(
          (eq) => eq.equipmentId === newEquipment.equipmentId
        );
        if (!exists) {
          const updated = [...current, newEquipment];
          localStorage.setItem("equipmentData", JSON.stringify(updated));
          return updated;
        }
        return current;
      });
    }
  };

  const addVendor = async (newVendor) => {
    try {
      await axios.post(`${API_BASE}/vendors`, newVendor);
      const vendorsRes = await axios.get(`${API_BASE}/vendors`, {
        timeout: 8000,
      });
      const rawVendors = Array.isArray(vendorsRes.data) ? vendorsRes.data : [];
      const list = rawVendors
        .map((item) => ({
          vendorId: item.vendorId ?? item.id ?? item.code,
          vendorName: item.vendorName ?? item.name ?? item.title,
          contactEmail:
            item.contactEmail ?? item.email ?? item.mail ?? item.emailId ?? "",
        }))
        .filter((v) => v.vendorId && v.vendorName);
      setVendors(list);
    } catch (error) {
      console.error(
        "Failed to add vendor to API; adding to local state:",
        error
      );
      setVendors((prev) => {
        const current = Array.isArray(prev) ? prev : [];
        const updated = [...current, newVendor];
        localStorage.setItem("vendorsData", JSON.stringify(updated));
        return updated;
      });
    }
  };

  return {
    equipmentData,
    setEquipmentData,
    vendorData,
    setVendorData,
    vendors,
    equipment,
    loading,
    error,
    generateEquipID,
    addEquipment,
    addVendor,
    resetWizard,
    eqId,
    setEqId,
  };
}
