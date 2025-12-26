import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const AdminProfile = () => {
  // placeholder user data; replace with real data source (context/api)
  const [user, setUser] = useState({
    name: "Admin User",
    email: "admin@example.com",
    role: "Administrator",
    phone: "",
  });
  const [editing, setEditing] = useState(false);

  const handleChange = (e) => setUser({ ...user, [e.target.name]: e.target.value });
  const save = () => {
    // TODO: call API to save profile
    setEditing(false);
  };

  return (
    <div className="container-fluid py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex flex-column flex-sm-row align-items-center gap-3">
                <div className="text-center">
                  <div className="avatar rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center" style={{width:96,height:96}}>
                    <span className="fs-4">{user.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</span>
                  </div>
                  <small className="d-block mt-2 text-muted">{user.role}</small>
                </div>

                <div className="flex-fill">
                  <h5 className="card-title mb-1">{user.name}</h5>
                  <p className="text-muted mb-2">{user.email}</p>

                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-primary btn-sm" onClick={() => setEditing((v) => !v)}>
                      {editing ? "Cancel" : "Edit Profile"}
                    </button>
                    {editing && (
                      <button className="btn btn-primary btn-sm" onClick={save}>
                        Save
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <hr />

              <form>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small">Full name</label>
                    <input name="name" className="form-control" value={user.name} onChange={handleChange} readOnly={!editing} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small">Email</label>
                    <input name="email" type="email" className="form-control" value={user.email} onChange={handleChange} readOnly={!editing} />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small">Role</label>
                    <input name="role" className="form-control" value={user.role} readOnly />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small">Phone</label>
                    <input name="phone" className="form-control" value={user.phone} onChange={handleChange} readOnly={!editing} />
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="mt-3 text-muted small">
            Change password, 2FA and other security options are available in Security settings (implement as needed).
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;