import React, { useEffect, useState } from "react";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";

const API = "http://localhost:3000";

function AdminCareGuides() {
  const [guides, setGuides] = useState([]);
  // Removed pendingOnly filter; show all guides and visually indicate approval status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const emptyForm = {
    title: "",
    species: "Dog",
    breed: "",
    category: "general",
    description: "",
    content: "",
    checklist: [],
    tips: [],
    imageUrl: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchGuides = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API}/api/care-guides/admin/all`, {
        headers: { "x-auth-token": token },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Failed to load guides");
      setGuides(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuides();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(
        editingId
          ? `${API}/api/care-guides/admin/${editingId}`
          : `${API}/api/care-guides/admin`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            "x-auth-token": token,
          },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Save failed");
      resetForm();
      fetchGuides();
    } catch (e) {
      setError(e.message);
    }
  };

  const deleteGuide = async (id) => {
    if (!window.confirm("Delete this guide?")) return;
    try {
      const res = await fetch(`${API}/api/care-guides/admin/${id}`, {
        method: "DELETE",
        headers: { "x-auth-token": token },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Delete failed");
      fetchGuides();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(`${API}/api/care-guides/admin/upload-image`, {
        method: "POST",
        headers: { "x-auth-token": token },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Upload failed");

      setForm({ ...form, imageUrl: data.imageUrl });
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  };

  const updateChecklistItem = (index, key, value) => {
    const next = [...form.checklist];
    next[index] = { ...next[index], [key]: value };
    setForm({ ...form, checklist: next });
  };

  const updateTip = (index, value) => {
    const next = [...form.tips];
    next[index] = value;
    setForm({ ...form, tips: next });
  };

  return (
    <>
      <AdminHeader />
      <div className="admin-layout">
        <AdminNav />
        <div className="admin-content">
          <h2>Admin Care Guides</h2>

          <div className="admin-guides-layout">
            <section className="card">
              <div className="toolbar">
                {error && <span className="error-text">{error}</span>}
              </div>

              {loading ? (
                <p>Loading...</p>
              ) : (
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Species</th>
                        <th>Category</th>
                        <th>Views</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guides.map((g) => (
                        <tr key={g._id}>
                          <td className="cell-ellipsis" title={g.title}>
                            {g.title}
                          </td>
                          <td>{g.species}</td>
                          <td>{g.category}</td>
                          <td>{g.views}</td>
                          <td className="actions">
                            <button
                              className="btn"
                              onClick={() => {
                                setEditingId(g._id);
                                setForm({
                                  title: g.title || "",
                                  species: g.species || "Dog",
                                  breed: g.breed || "",
                                  category: g.category || "general",
                                  description: g.description || "",
                                  content: g.content || "",
                                  checklist: g.checklist || [],
                                  tips: g.tips || [],
                                  imageUrl: g.imageUrl || "",
                                });
                              }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => deleteGuide(g._id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <aside className="card form-card sticky">
              <h2 className="form-title">
                {editingId ? "Edit Guide" : "Create Guide"}
              </h2>
              <form onSubmit={handleSubmit} className="admin-form">
                <div className="form-section">
                  <h3>Basic Info</h3>
                  <div className="grid grid-2">
                    <div className="field">
                      <label>Title</label>
                      <input
                        value={form.title}
                        onChange={(e) =>
                          setForm({ ...form, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="field">
                      <label>Species</label>
                      <select
                        value={form.species}
                        onChange={(e) =>
                          setForm({ ...form, species: e.target.value })
                        }
                      >
                        <option value="Dog">Dog</option>
                        <option value="Cat">Cat</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Breed (optional)</label>
                      <input
                        value={form.breed}
                        onChange={(e) =>
                          setForm({ ...form, breed: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Category</label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value })
                        }
                      >
                        <option value="nutrition">Nutrition</option>
                        <option value="health">Health</option>
                        <option value="grooming">Grooming</option>
                        <option value="training">Training</option>
                        <option value="behavior">Behavior</option>
                        <option value="general">General</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Media</h3>
                  <div className="field">
                    <label>Upload Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                    {uploading && (
                      <p style={{ color: "#666", fontSize: "14px" }}>
                        Uploading...
                      </p>
                    )}
                    {form.imageUrl && (
                      <div style={{ marginTop: "10px" }}>
                        <img
                          src={form.imageUrl}
                          alt="Preview"
                          style={{
                            maxWidth: "200px",
                            maxHeight: "150px",
                            borderRadius: "8px",
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ display: "block", marginTop: "8px" }}
                          onClick={() => setForm({ ...form, imageUrl: "" })}
                        >
                          Remove Image
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-section">
                  <h3>Description</h3>
                  <div className="field">
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      rows={3}
                      required
                    />
                  </div>
                </div>

                <div className="form-section">
                  <h3>Content</h3>
                  <div className="field">
                    <textarea
                      value={form.content}
                      onChange={(e) =>
                        setForm({ ...form, content: e.target.value })
                      }
                      rows={8}
                      required
                    />
                  </div>
                </div>

                <div className="form-section">
                  <div className="section-header">
                    <h3>Checklist</h3>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setForm({
                          ...form,
                          checklist: [
                            ...(form.checklist || []),
                            { text: "", category: "daily" },
                          ],
                        })
                      }
                    >
                      Add Item
                    </button>
                  </div>
                  {(form.checklist || []).map((item, idx) => (
                    <div key={idx} className="checklist-row">
                      <input
                        placeholder="Item text"
                        value={item.text || ""}
                        onChange={(e) =>
                          updateChecklistItem(idx, "text", e.target.value)
                        }
                      />
                      <select
                        value={item.category || "daily"}
                        onChange={(e) =>
                          updateChecklistItem(idx, "category", e.target.value)
                        }
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="initial">Initial</option>
                      </select>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          const next = [...form.checklist];
                          next.splice(idx, 1);
                          setForm({ ...form, checklist: next });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="form-section">
                  <div className="section-header">
                    <h3>Tips</h3>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setForm({ ...form, tips: [...(form.tips || []), ""] })
                      }
                    >
                      Add Tip
                    </button>
                  </div>
                  {(form.tips || []).map((tip, idx) => (
                    <div key={idx} className="tip-row">
                      <input
                        placeholder={`Tip #${idx + 1}`}
                        value={tip || ""}
                        onChange={(e) => updateTip(idx, e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          const next = [...form.tips];
                          next.splice(idx, 1);
                          setForm({ ...form, tips: next });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingId ? "Save Changes" : "Create Guide"}
                  </button>
                  {editingId && (
                    <button type="button" className="btn" onClick={resetForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

export default AdminCareGuides;
