export default function Stat({ label, value, negative }) {
  return (
    <div className="stat">
      <div className="muted">{label}</div>
      <div className={negative ? "stat-value negative" : "stat-value"}>{value}</div>
    </div>
  );
}