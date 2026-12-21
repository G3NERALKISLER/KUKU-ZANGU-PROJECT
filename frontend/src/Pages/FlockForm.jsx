import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import { readErrors } from "../utils/errors";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

export default function FlockForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [breeds, setBreeds] = useState([]);
  const [form, setForm] = useState({
    name: "",
    breed: "",
    bird_type: "EGG",
    initial_count: "",
    start_date: today(),
    is_active: true,
  });
  const [newBreed, setNewBreed] = useState(null); // null = hidden, text = typing
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const breedsRes = await api.get("/breeds/");
        setBreeds(breedsRes.data.results ?? breedsRes.data);
        if (isEdit) {
          const { data } = await api.get(`/flocks/${id}/`);
          setForm({
            name: data.name,
            breed: String(data.breed),
            bird_type: data.bird_type,
            initial_count: String(data.initial_count),
            start_date: data.start_date,
            is_active: data.is_active,
          });
        }
      } catch (err) {
        setError(readErrors(err, "Could not load the form."));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, isEdit]);

  function set(field) {
    return (e) =>
      setForm({
        ...form,
        [field]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
      });
  }

  async function addBreed() {
    const name = newBreed.trim();
    if (!name) return;
    setError("");
    try {
      const { data } = await api.post("/breeds/", { name });
      setBreeds([...breeds, data].sort((a, b) => a.name.localeCompare(b.name)));
      setForm({ ...form, breed: String(data.id) });
      setNewBreed(null);
    } catch (err) {
      setError(readErrors(err, "Could not add the breed."));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      breed: Number(form.breed),
      bird_type: form.bird_type,
      initial_count: Number(form.initial_count),
      start_date: form.start_date,
    };
    if (isEdit) payload.is_active = form.is_active;

    try {
      if (isEdit) await api.patch(`/flocks/${id}/`, payload);
      else await api.post("/flocks/", payload);
      navigate("/");
    } catch (err) {
      setError(readErrors(err, "Could not save the flock."));
      setSaving(false);
    }
  }

  if (loading) return <div className="page"><p className="muted">Loading...</p></div>;

  return (
    <div className="page">
      <Link to="/" className="back">&larr; Back to dashboard</Link>
      <h1>{isEdit ? "Edit flock" : "Add flock"}</h1>

      <form className="form-card" onSubmit={handleSubmit}>
        {error && <p className="error">{error}</p>}

        <div className="field">
          <label htmlFor="name">Flock name</label>
          <input
            id="name"
            value={form.name}
            onChange={set("name")}
            placeholder="e.g. Kienyeji layers - Jan batch"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="breed">Breed</label>
          <select id="breed" value={form.breed} onChange={set("breed")} required>
            <option value="">Choose a breed</option>
            {breeds.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          {newBreed === null ? (
            <button type="button" className="link-button" onClick={() => setNewBreed("")}>
              + Add a new breed
            </button>
          ) : (
            <div className="inline-row" style={{ marginTop: 8 }}>
              <input
                autoFocus
                value={newBreed}
                onChange={(e) => setNewBreed(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addBreed();
                  }
                }}
                placeholder="Breed name"
              />
              <button type="button" onClick={addBreed}>Add</button>
              <button type="button" onClick={() => setNewBreed(null)}>Cancel</button>
            </div>
          )}
        </div>

        <div className="field">
          <label>Purpose</label>
          <div className="radio-row">
            <label>
              <input
                type="radio"
                name="bird_type"
                value="EGG"
                checked={form.bird_type === "EGG"}
                onChange={set("bird_type")}
              />
              Egg chickens
            </label>
            <label>
              <input
                type="radio"
                name="bird_type"
                value="MEAT"
                checked={form.bird_type === "MEAT"}
                onChange={set("bird_type")}
              />
              Meat chickens
            </label>
          </div>
        </div>

        <div className="field">
          <label htmlFor="initial_count">Starting number of birds</label>
          <input
            id="initial_count"
            type="number"
            min="1"
            value={form.initial_count}
            onChange={set("initial_count")}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="start_date">Start date</label>
          <input
            id="start_date"
            type="date"
            value={form.start_date}
            onChange={set("start_date")}
            required
          />
        </div>

        {isEdit && (
          <div className="field">
            <label className="radio-row">
              <input type="checkbox" checked={form.is_active} onChange={set("is_active")} />
              Active flock
            </label>
          </div>
        )}

        <button type="submit" className="primary" disabled={saving}>
          {saving ? "Saving..." : isEdit ? "Save changes" : "Create flock"}
        </button>
      </form>
    </div>
  );
}