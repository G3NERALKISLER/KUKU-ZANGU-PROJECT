import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import { readErrors } from "../utils/errors";

const today = () => new Date().toLocaleDateString("en-CA");

function emptyValues(fields) {
  const values = {};
  fields.forEach((f) => {
    values[f.name] = f.type === "date" ? today() : f.defaultValue ?? "";
  });
  return values;
}

export default function RecordTab({
  flock,
  onChange,
  endpoint,
  fields,
  columns,
  addLabel,
  emptyText,
  describe,
}) {
  const [records, setRecords] = useState([]);
  const [values, setValues] = useState(() => emptyValues(fields));
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/${endpoint}/`, { params: { flock: flock.id } });
      setRecords(data.results ?? data);
    } catch (err) {
      setError(readErrors(err, "Could not load the records."));
    }
  }, [endpoint, flock.id]);

  useEffect(() => {
    load();
  }, [load]);

  function reset() {
    setEditingId(null);
    setValues(emptyValues(fields));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = { flock: flock.id };
    fields.forEach((f) => {
      payload[f.name] = f.type === "number" ? Number(values[f.name]) : values[f.name];
    });

    try {
      if (editingId) await api.patch(`/${endpoint}/${editingId}/`, payload);
      else await api.post(`/${endpoint}/`, payload);
      reset();
      await load();
      onChange();
    } catch (err) {
      setError(readErrors(err, "Could not save the record."));
    } finally {
      setSaving(false);
    }
  }

  function startEdit(record) {
    const next = {};
    fields.forEach((f) => {
      next[f.name] = String(record[f.name] ?? "");
    });
    setValues(next);
    setEditingId(record.id);
    setError("");
  }

  async function remove(record) {
    if (!window.confirm(`Delete this record? (${describe(record)})`)) return;
    try {
      await api.delete(`/${endpoint}/${record.id}/`);
      if (editingId === record.id) reset();
      await load();
      onChange();
    } catch (err) {
      setError(readErrors(err, "Could not delete the record."));
    }
  }

  return (
    <div>
      <form className="record-form" onSubmit={handleSubmit}>
        {fields.map((f) => (
          <div key={f.name} className={f.wide ? "field wide" : "field"}>
            <label htmlFor={`${endpoint}-${f.name}`}>{f.label}</label>
            {f.type === "select" ? (
              <select
                id={`${endpoint}-${f.name}`}
                value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : (
              <input
                id={`${endpoint}-${f.name}`}
                type={f.type}
                min={f.min}
                step={f.step}
                placeholder={f.placeholder}
                maxLength={f.maxLength}
                required={f.required !== false}
                value={values[f.name]}
                onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              />
            )}
          </div>
        ))}
        <div className="record-form-actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : addLabel}
          </button>
          {editingId && <button type="button" onClick={reset}>Cancel edit</button>}
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      {records.length === 0 ? (
        <p className="muted">{emptyText}</p>
      ) : (
        <table className="records">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.label}>{c.label}</th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.label}>{c.render ? c.render(r) : r[c.key]}</td>
                ))}
                <td className="row-actions">
                  <button type="button" onClick={() => startEdit(r)}>Edit</button>
                  <button type="button" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

