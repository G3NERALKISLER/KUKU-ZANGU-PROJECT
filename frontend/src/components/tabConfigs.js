import { formatMoney, formatNumber } from "../utils/format";
export const RECORD_TABS = {
  deaths: {
    endpoint: "mortalities",
    addLabel: "Add record",
    emptyText: "No deaths recorded. That's good news.",
    describe: (r) => `${r.count} birds on ${r.date}`,
    fields: [
      { name: "date", label: "Date", type: "date" },
      { name: "count", label: "Birds that died", type: "number", min: 1 },
      {
        name: "note",
        label: "Cause or note (optional)",
        type: "text",
        required: false,
        maxLength: 200,
        wide: true,
      },
    ],
    columns: [
      { label: "Date", key: "date" },
      { label: "Died", render: (r) => formatNumber(r.count) },
      { label: "Note", render: (r) => r.note || "" },
    ],
  },
    sales: {
    endpoint: "sales",
    addLabel: "Add sale",
    emptyText: "No birds sold yet.",
    describe: (r) => `${r.quantity} birds on ${r.date}`,
    fields: [
      { name: "date", label: "Date", type: "date" },
      { name: "quantity", label: "Birds sold", type: "number", min: 1 },
      {
        name: "price_per_bird",
        label: "Price per bird (KES)",
        type: "number",
        min: 0,
        step: "0.01",
      },
    ],
    columns: [
      { label: "Date", key: "date" },
      { label: "Sold", render: (r) => formatNumber(r.quantity) },
      { label: "Price per bird", render: (r) => formatMoney(r.price_per_bird) },
      {
        label: "Total",
        render: (r) => formatMoney(Number(r.quantity) * Number(r.price_per_bird)),
      },
    ],
  },
    "egg-sales": {
    endpoint: "egg-sales",
    addLabel: "Add egg sale",
    emptyText: "No egg sales recorded.",
    describe: (r) => `${r.quantity} eggs on ${r.date}`,
    fields: [
      { name: "date", label: "Date", type: "date" },
      { name: "quantity", label: "Eggs sold", type: "number", min: 1 },
      {
        name: "price_per_tray",
        label: "Price per tray (KES)",
        type: "number",
        min: 0,
        step: "0.01",
      },
    ],
    columns: [
      { label: "Date", key: "date" },
      { label: "Sold", render: (r) => formatNumber(r.quantity) },
      { label: "Price per tray", render: (r) => formatMoney(r.price_per_tray) },
      {
        label: "Total",
        render: (r) => formatMoney(Number(r.quantity) * Number(r.price_per_tray/30)),
      },
    ],
  },
};
