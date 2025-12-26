import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import "./VendorList.css";

function VendorList({ searchTerm = "" }) {
  const [vendors, setVendors] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    axios
      .get("http://localhost:3000/vendors")
      .then((response) => {
        const data = response.data;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.vendors)
          ? data.vendors
          : null;
        if (!list) {
          throw new Error("Invalid data format received from vendors endpoint");
        }
        if (!cancelled) setVendors(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || "Failed to fetch vendors.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredVendors = useMemo(() => {
    if (!searchTerm) return vendors;
    const term = searchTerm.toLowerCase();
    return vendors.filter((vendor) => {
      const name = (vendor.vendorName ?? vendor.name ?? "")
        .toString()
        .toLowerCase();
      const email = (vendor.contactEmail ?? "").toString().toLowerCase();
      const id = (vendor.vendorId ?? vendor.id ?? "").toString().toLowerCase();
      return name.includes(term) || email.includes(term) || id.includes(term);
    });
  }, [vendors, searchTerm]);

  if (loading) return <div className="vendor-loading">Loading vendors...</div>;

  return (
    <div className="vendor-table-container">
      {error && <div className="vendor-error">Error: {error}</div>}

      {filteredVendors.length === 0 ? (
        <div className="vendor-empty">No vendors found.</div>
      ) : (
        <div className="vendor-table-wrap">
          <table className="vendor-table" aria-label="Vendor list">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" name="select" />
                </th>
                <th>Vendor ID</th>
                <th>Vendor Name</th>
                <th>Contact Email</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((vendor) => {
                const key = vendor.vendorId ?? vendor.id ?? vendor.vendorName;
                const id = vendor.vendorId ?? vendor.id ?? "-";
                const name =
                  vendor.vendorName ?? vendor.name ?? "Unknown vendor";
                const email = vendor.contactEmail ?? "no-email@example.com";
                return (
                  <tr key={key}>
                    <td>
                      <input type="checkbox" name="select" />
                    </td>

                    <td className="vendor-id">{id}</td>
                    <td className="vendor-name">{name}</td>
                    <td className="vendor-email">{email}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default VendorList;
