import { useCallback, useEffect, useState } from "react";
import api from "../api/client";
import EggsTab from "../components/EggsTab";
import Stat from "../components/Stat";
import { readErrors } from "../utils/errors";
import { formatMoney, formatNumber } from "../utils/format";
import RecordTab from "../components/RecordTab";
import { RECORD_TABS } from "../components/tabConfigs"; 
import EggChart from "../components/EggChart";
import { Link, useNavigate, useParams } from "react-router-dom";

  
const TABS = [
  { key: "eggs", label: "Eggs", eggOnly: true },
  { key: "sales", label: "Bird Sales" },
  { key: "egg-sales", label: "Egg Sales", eggOnly: true },
  { key: "additions", label: "Add birds" },
  { key: "expenses", label: "Expenses" },
  { key: "deaths", label: "Deaths" },
];

export default function FlockDetail() {
  const { id } = useParams();
  const [flock, setFlock] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(null);
    const [version, setVersion] = useState(0);

  
  const loadFlock = useCallback(async () => {
    try {
      const { data } = await api.get(`/flocks/${id}/`);
      setFlock(data);
    } catch (err) {
      setError(readErrors(err, "Could not load this flock."));
    }
  }, [id]);

  useEffect(() => {
    loadFlock();
  }, [loadFlock]);
  function refresh() {
    loadFlock();
    setVersion((v) => v + 1);
  }
    async function handleDelete() {
    const typed = window.prompt(
      `This permanently deletes "${flock.name}" and all of its records ` +
        `(eggs, deaths, sales, expenses and added birds).\n\n` +
        `Type the flock name to confirm:`
    );
    if (typed === null) return;
    if (typed.trim() !== flock.name) {
      window.alert("The name didn't match, so nothing was deleted.");
      return;
    }
    try {
      await api.delete(`/flocks/${flock.id}/`);
      navigate("/");
    } catch (err) {
      setActionError(readErrors(err, "Could not delete the flock."));
    }
  }
  const navigate = useNavigate();
  const [actionError, setActionError] = useState("");
  if (error) {
    return (
      <div className="page">
        <Link to="/" className="back">&larr; Back to dashboard</Link>
        <p className="error">{error}</p>
      </div>
    );
  }
  if (!flock) return <div className="page"><p className="muted">Loading...</p></div>;

  const isEgg = flock.bird_type === "EGG";
  const visibleTabs = TABS.filter((t) => !t.eggOnly || isEgg);
  const active = tab ?? visibleTabs[0].key;

  return (
    <div className="page">
      <Link to="/" className="back">&larr; Back to dashboard</Link>

      <div className="topbar">
        <div>
          <h1 style={{ marginBottom: 4 }}>{flock.name}</h1>
          <div className="muted">
            {flock.breed_name} &middot; {isEgg ? "Egg chickens" : "Meat chickens"}
            {!flock.is_active && " · Inactive"}
          </div>
        
        </div>
              {actionError && <p className="error">{actionError}</p>}
        <div className="actions">
          <Link to={`/flocks/${flock.id}/edit`} className="button">Edit flock</Link>
          <button type="button" className="danger" onClick={handleDelete}>Delete flock</button>
        </div>
      </div>

      <div className="stats">
        <Stat label="Birds now" value={formatNumber(flock.current_birds)} />
        <Stat label="Birds sold" value={formatNumber(flock.total_sold)} />
        {isEgg && <Stat label="Eggs collected" value={formatNumber(flock.total_eggs)} />}
        {isEgg && <Stat label="Eggs sold" value={formatNumber(flock.total_eggs - flock.eggs_in_stock)} />}
        {isEgg && <Stat label="Eggs in stock" value={formatNumber(flock.eggs_in_stock)} />}

        <Stat label="Chicken sales" value={formatMoney(flock.sales_income)} />
        {isEgg && <Stat label="Egg sales" value={formatMoney(flock.egg_sales_income)} />}

        <Stat label="Expenses" value={formatMoney(flock.total_expenses)} />
        <Stat
          label="Profit"
          value={formatMoney(flock.profit)}
          negative={Number(flock.profit) < 0}
        />
      </div>

      <p className="muted">
        Started with {formatNumber(flock.initial_count)}, added {formatNumber(flock.total_added)},
        died {formatNumber(flock.total_dead)}, sold {formatNumber(flock.total_sold)}.
      </p>
          {isEgg && <EggChart flockId={flock.id} version={version} />}
      <div className="tabs">
        {visibleTabs.map((t) => (
          
          <button
            key={t.key}
            type="button"
            className={t.key === active ? "tab active" : "tab"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

            {active === "eggs" ? (
        <EggsTab flock={flock} onChange={loadFlock} />
      ) : RECORD_TABS[active] ? (
        <RecordTab key={active} flock={flock} onChange={loadFlock} {...RECORD_TABS[active]} />
      ) : (
        <p className="muted">This tab is coming in the next step.</p>
      )}
    </div>
  );
}