type StatsCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  trend?: { value: string; isPositive: boolean };
};

export const StatsCard = ({ title, value, subtitle, icon, trend }: StatsCardProps) => {
  return (
    <div className="stats-card">
      <div className="stats-card__header">
        <div className="stats-card__icon">{icon || '📊'}</div>
        <div className="stats-card__title">{title}</div>
      </div>
      <div className="stats-card__value">{value}</div>
      {subtitle && <div className="stats-card__subtitle">{subtitle}</div>}
      {trend && (
        <div className={`stats-card__trend ${trend.isPositive ? 'trend--positive' : 'trend--negative'}`}>
          {trend.isPositive ? '↑' : '↓'} {trend.value}
        </div>
      )}
    </div>
  );
};

