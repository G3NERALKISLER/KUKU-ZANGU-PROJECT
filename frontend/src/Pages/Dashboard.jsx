import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { formatMoney, formatNumber } from "../utils/format";
import Stat from "../components/Stat";
import ProfitChart from "../components/ProfitChart";


function FlockCard({ flock }) {
  const isEgg = flock.bird_type === "EGG";
  return (
    <Link to={`/flocks/${flock.id}`} className="flock-card">
      <div className="flock-head">
        <strong>{flock.name}</strong>
        <span className="badge">{isEgg ? "Egg" : "Meat"}</span>
      </div>
      <div className="muted">{flock.breed_name}</div>
      <div className="flock-numbers">
        <div>
          <div className="muted">Birds</div>
          <strong>{formatNumber(flock.current_birds)}</strong>
        </div>
        {isEgg && (
          <div>
            <div className="muted">Eggs</div>
            <strong>{formatNumber(flock.total_eggs)}</strong>
          </div>
        )}
        <div>
          <div className="muted">Profit</div>
          <strong className={Number(flock.profit) < 0 ? "negative" : ""}>
            {formatMoney(flock.profit)}
          </strong>
        </div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/")
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load your farm data."));
  }, []);

  return (
    <div className="page">
      <div className="topbar">
        <h1>KUKU ZANGU</h1>
        <div className="actions">
          <Link to="/flocks/new" className="button">Add flock</Link>
          <button onClick={logout}>Log out</button>
        </div>
      </div>

      {error && <p className="negative">{error}</p>}
      {!data && !error && <p className="muted">Loading...</p>}

      {data && (
        <>
          <div className="stats">
            <Stat label="Total birds" value={formatNumber(data.totals.current_birds)} />
            <Stat label="Total eggs collected" value={formatNumber(data.totals.total_eggs)} />
            <Stat label="Total egg sales" value={formatMoney(data.totals.egg_sales_income)} />
            <Stat label="Total chicken sales" value={formatMoney(data.totals.sales_income)} />
            <Stat label="Total expenses" value={formatMoney(data.totals.total_expenses)} />
            <Stat
              label="Profit"
              value={formatMoney(data.totals.profit)}
              negative={Number(data.totals.profit) < 0}
            />
          </div>
          <ProfitChart flocks={data.flocks} />
          <h2>Your flocks ({data.totals.flock_count})</h2>

          {data.flocks.length === 0 ? (
            <div className="empty">
              <p>You have no flocks yet.</p>
              <Link to="/flocks/new" className="button">Add your first flock</Link>
            </div>
          ) : (
            <div className="flock-grid">
              {data.flocks.map((flock) => (
                <FlockCard key={flock.id} flock={flock} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}