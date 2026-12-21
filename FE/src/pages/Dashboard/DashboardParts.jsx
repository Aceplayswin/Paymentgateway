import { FiArrowDownRight, FiArrowUpRight, FiChevronRight, FiMinus } from "react-icons/fi";
import { Link } from "react-router-dom";

const TREND_ICONS = { up: FiArrowUpRight, down: FiArrowDownRight, flat: FiMinus };

export function Trend({ trend, note }) {
  const Icon = trend ? TREND_ICONS[trend.direction] : null;

  return (
    <p className="dash-trend">
      {trend ? (
        <span className={`dash-trend__chip dash-trend__chip--${trend.tone}`}>
          <Icon size={14} aria-hidden="true" />
          {trend.text}
        </span>
      ) : null}
      {note ? <span className="dash-trend__note">{note}</span> : null}
    </p>
  );
}

export function KpiCard({ label, value, Icon, trend, note }) {
  return (
    <article className="dash-card dash-kpi">
      <span className="dash-kpi__icon">
        <Icon size={20} aria-hidden="true" />
      </span>
      <h2 className="dash-kpi__label">{label}</h2>
      <p className="dash-kpi__value">{value}</p>
      <Trend trend={trend} note={note} />
    </article>
  );
}

export function Panel({ title, subtitle, legend, actions, className = "", children }) {
  return (
    <section className={`dash-card dash-panel ${className}`}>
      <header className="dash-panel__head">
        <div>
          <h2 className="dash-panel__title">{title}</h2>
          <p className="dash-panel__subtitle">{subtitle}</p>
        </div>
        {legend ? (
          <ul className="dash-legend">
            {legend.map((item) => (
              <li key={item.label}>
                <span
                  className={`dash-legend__key${item.dashed ? " dash-legend__key--dashed" : ""}`}
                  style={{ color: item.color }}
                />
                {item.label}
              </li>
            ))}
          </ul>
        ) : null}
        {actions}
      </header>
      <div className="dash-panel__body">{children}</div>
    </section>
  );
}

export function EmptyState({ Icon, title, text, children }) {
  return (
    <div className="dash-empty">
      <span className="dash-empty__icon">
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="dash-empty__title">{title}</p>
      <p className="dash-empty__text">{text}</p>
      {children}
    </div>
  );
}

export function LinkList({ title, subtitle, items }) {
  return (
    <section className="dash-card dash-links">
      <header>
        <h2 className="dash-panel__title">{title}</h2>
        <p className="dash-panel__subtitle">{subtitle}</p>
      </header>
      <ul className="dash-links__list">
        {items.map(({ label, note, value, to, Icon, highlight }) => (
          <li key={to}>
            <Link className="dash-links__item" to={to}>
              <span className="dash-links__icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              <span className="dash-links__copy">
                <strong>{label}</strong>
                <small>{note}</small>
              </span>
              {value === undefined ? null : (
                <span className={`dash-links__value${highlight ? " dash-links__value--on" : ""}`}>{value}</span>
              )}
              <FiChevronRight className="dash-links__arrow" size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ChartTooltip({ active, payload, label, format = (value) => value }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="dash-tooltip">
      <p>{label}</p>
      {payload.map((item) => (
        <span key={item.dataKey}>
          <i style={{ background: item.color }} />
          {item.name}
          <strong>{format(item.value)}</strong>
        </span>
      ))}
    </div>
  );
}

// Same grid as the finished page, so nothing jumps when the data arrives.
export function DashboardSkeleton() {
  return (
    <div className="dash-grid" role="status" aria-label="Loading dashboard">
      {["hero", "links", "kpi", "kpi", "kpi", "kpi", "wide", "side", "third", "third", "third"].map((area, index) => (
        <div key={index} className={`dash-skeleton dash-skeleton--${area}`} />
      ))}
    </div>
  );
}
