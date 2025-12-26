import { MdTrendingUp, MdTrendingDown } from 'react-icons/md'
import './StatCard.css'

function StatCard({ title, value, change, period, icon: Icon, color }) {
  const isPositive = change >= 0

  const formatValue = (val) => {
    if (typeof val === 'number') {
      if (val >= 1000) {
        return `€${(val / 1000).toFixed(1)}k`
      }
      return `€${val.toFixed(2)}`
    }
    return val
  }

  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div className={`stat-icon ${color || 'blue'}`}>
          {Icon && <Icon />}
        </div>
        <div className={`stat-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <MdTrendingUp /> : <MdTrendingDown />}
          <span>{Math.abs(change)}%</span>
        </div>
      </div>
      <div className="stat-content">
        <h3 className="stat-title">{title}</h3>
        <p className="stat-value">{formatValue(value)}</p>
        <p className="stat-period">{period}</p>
      </div>
    </div>
  )
}

export default StatCard

