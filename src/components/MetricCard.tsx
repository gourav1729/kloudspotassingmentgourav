import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  comparison?: {
    change: number;
    changePercent: number;
  };
  icon?: ReactNode;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  comparison,
  className = '',
}) => {
  const isPositive = comparison ? comparison.change > 0 : null;
  const isNegative = comparison ? comparison.change < 0 : null;
  const changePercent = comparison ? Math.abs(comparison.changePercent) : 0;

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 relative ${className}`}>
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      
      {comparison && (
        <div className="flex items-center gap-1 text-sm">
          {isPositive ? (
            <>
              <TrendingUp size={14} className="text-green-600" />
              <span className="text-green-600 font-medium">
                {changePercent}% More than yesterday
              </span>
            </>
          ) : isNegative ? (
            <>
              <TrendingDown size={14} className="text-red-600" />
              <span className="text-red-600 font-medium">
                {changePercent}% Less than yesterday
              </span>
            </>
          ) : (
            <span className="text-gray-600">No change</span>
          )}
        </div>
      )}
    </div>
  );
};
