import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import AdminNav from "../components/AdminNav";
import AdminHeader from "../components/AdminHeader";
import { apiUrl } from "../config/api";

function AdminCareGuides() {
  const { t } = useTranslation();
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
      const res = await fetch(apiUrl("/care-guides/admin/all"), {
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
          ? apiUrl(`/care-guides/admin/${editingId}`)
          : apiUrl("/care-guides/admin"),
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
    if (!window.confirm(t("adminCareGuides.deleteConfirm"))) return;
    try {
      const res = await fetch(apiUrl(`/care-guides/admin/${id}`), {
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

      const res = await fetch(apiUrl("/care-guides/admin/upload-image"), {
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
          <h2>{t("adminCareGuides.title")}</h2>

          <div className="admin-guides-layout">
            <section className="card">
              <div className="toolbar">
                {error && <span className="error-text">{error}</span>}
              </div>

              {loading ? (
                <p>{t("common.loading")}</p>
              ) : (
                <div className="table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>{t("adminCareGuides.tableTitle")}</th>
                        <th>{t("adminCareGuides.species")}</th>
                        <th>{t("adminCareGuides.category")}</th>
                        <th>{t("adminCareGuides.views")}</th>
                        <th>{t("adminCareGuides.actions")}</th>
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
                              {t("adminCareGuides.edit")}
                            </button>
                            <button
                              className="btn btn-danger"
                              onClick={() => deleteGuide(g._id)}
                            >
                              {t("adminCareGuides.delete")}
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
                {editingId ? t("adminCareGuides.editGuide") : t("adminCareGuides.createGuide")}
              </h2>
              <form onSubmit={handleSubmit} className="admin-form">
                <div className="form-section">
                  <h3>{t("adminCareGuides.basicInfo")}</h3>
                  <div className="grid grid-2">
                    <div className="field">
                      <label>{t("adminCareGuides.tableTitle")}</label>
                      <input
                        value={form.title}
                        onChange={(e) =>
                          setForm({ ...form, title: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="field">
                      <label>{t("adminCareGuides.species")}</label>
                      <select
                        value={form.species}
                        onChange={(e) =>
                          setForm({ ...form, species: e.target.value })
                        }
                      >
                        <option value="Dog">{t("createPet.dog")}</option>
                        <option value="Cat">{t("createPet.cat")}</option>
                        <option value="Other">{t("createPet.other")}</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>{t("adminCareGuides.breedOptional")}</label>
                      <input
                        value={form.breed}
                        onChange={(e) =>
                          setForm({ ...form, breed: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>{t("adminCareGuides.category")}</label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({ ...form, category: e.target.value })
                        }
                      >
                        <option value="nutrition">{t("careGuides.nutrition")}</option>
                        <option value="health">{t("careGuides.health")}</option>
                        <option value="grooming">{t("careGuides.grooming")}</option>
                        <option value="training">{t("careGuides.training")}</option>
                        <option value="behavior">{t("careGuides.behavior")}</option>
                        <option value="general">{t("careGuides.general")}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>{t("adminCareGuides.media")}</h3>
                  <div className="field">
                    <label>{t("adminCareGuides.uploadImage")}</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                    {uploading && (
                      <p style={{ color: "#666", fontSize: "14px" }}>
                        {t("adminCareGuides.uploading")}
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
                          {t("adminCareGuides.removeImage")}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-section">
                  <h3>{t("adminCareGuides.description")}</h3>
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
                  <h3>{t("adminCareGuides.content")}</h3>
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
                    <h3>{t("adminCareGuides.checklist")}</h3>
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
                      {t("adminCareGuides.addItem")}
                    </button>
                  </div>
                  {(form.checklist || []).map((item, idx) => (
                    <div key={idx} className="checklist-row">
                      <input
                        placeholder={t("adminCareGuides.itemText")}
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
                        <option value="daily">{t("careGuides.daily")}</option>
                        <option value="weekly">{t("careGuides.weekly")}</option>
                        <option value="monthly">{t("careGuides.monthly")}</option>
                        <option value="initial">{t("careGuides.initial")}</option>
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
                        {t("adminCareGuides.delete")}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="form-section">
                  <div className="section-header">
                    <h3>{t("adminCareGuides.tips")}</h3>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        setForm({ ...form, tips: [...(form.tips || []), ""] })
                      }
                    >
                      {t("adminCareGuides.addTip")}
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
                        {t("adminCareGuides.delete")}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingId ? t("adminCareGuides.saveChanges") : t("adminCareGuides.create")}
                  </button>
                  {editingId && (
                    <button type="button" className="btn" onClick={resetForm}>
                      {t("common.cancel")}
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
