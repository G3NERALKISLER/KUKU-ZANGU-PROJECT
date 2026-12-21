import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import { readErrors } from "../utils/errors";
import { formatNumber } from "../utils/format";

const today = () => new Date().toLocaleDateString("en-CA");

export default function EggsTab({ flock, onChange }) {
  const [records, setRecords] = useState([]);
  const [date, setDate] = useState(today());
  const [quantity, setQuantity] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/egg-collections/", { params: { flock: flock.id } });
      setRecords(data.results ?? data);
    } catch (err) {
      setError(readErrors(err, "Could not load egg records."));
    }
  }, [flock.id]);

  useEffect(() => {
    load();
  }, [load]);

  function reset() {
    setEditingId(null);
    setDate(today());
    setQuantity("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const payload = { flock: flock.id, date, quantity: Number(quantity) };
    try {
      if (editingId) await api.patch(`/egg-collections/${editingId}/`, payload);
      else await api.post("/egg-collections/", payload);
      reset();
      await load();
      onChange();
    } catch (err) {
      const msg = readErrors(err, "Could not save the record.");
      setError(
        msg.includes("unique set")
          ? "There is already a record for that date. Edit it from the list below."
          : msg
      );
    } finally {
      setSaving(false);
    }
  }

  function startEdit(record) {
    setEditingId(record.id);
    setDate(record.date);
    setQuantity(String(record.quantity));
    setError("");
  }

  async function remove(record) {
    if (!window.confirm(`Delete the ${record.quantity} eggs recorded on ${record.date}?`)) return;
    try {
      await api.delete(`/egg-collections/${record.id}/`);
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
        <div className="field">
          <label htmlFor="egg-date">Date</label>
          <input id="egg-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="egg-qty">Eggs collected</label>
          <input
            id="egg-qty"
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </div>
        <div className="record-form-actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "Add record"}
          </button>
          {editingId && (
            <button type="button" onClick={reset}>Cancel edit</button>
          )}
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      {records.length === 0 ? (
        <p className="muted">No egg records yet.</p>
      ) : (
        <table className="records">
          <thead>
            <tr>
              <th>Date</th>
              <th>Eggs</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{r.date}</td>
                <td>{formatNumber(r.quantity)}</td>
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