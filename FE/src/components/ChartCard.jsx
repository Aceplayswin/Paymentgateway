function ChartCard({ title, subtitle, actions = null, children }) {
  return (
    <section className="chart-card">
      <header className="chart-card-header">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        {actions}
      </header>
      <div className="chart-box">{children}</div>
    </section>
  );
}

export default ChartCard;
