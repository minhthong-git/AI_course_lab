import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface ChartDataPoint {
  label: string;
  value: number;
  [key: string]: any;
}

interface RevenueChartProps {
  type: 'monthly' | 'yearly' | 'status' | 'room' | 'breakdown' | 'gender' | 'contracts' | 'roomType' | 'faculty';
  data: ChartDataPoint[];
}

export const COLORS = ['#5B5FEF', '#06b6d4', '#ef4444', '#f59e0b'];
export const BREAKDOWN_COLORS = ['#10b981', '#3b82f6', '#06b6d4', '#f59e0b'];
export const GENDER_COLORS = ['#3b82f6', '#ec4899', '#8b5cf6'];
export const ROOMTYPE_COLORS = ['#6366f1', '#14b8a6', '#f43f5e'];
export const CONTRACT_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export const RevenueChart: React.FC<RevenueChartProps> = ({ type, data }) => {
  const formatYAxis = (tick: number) => {
    if (typeof tick !== 'number') return tick;
    if (tick >= 1_000_000) return `${(tick / 1_000_000).toFixed(1)}M ₫`;
    if (tick >= 1_000) return `${(tick / 1_000).toFixed(0)}k ₫`;
    return `${tick} ₫`;
  };

  const formatCountYAxis = (tick: number) => {
    if (typeof tick !== 'number') return tick;
    if (tick >= 1_000) return `${(tick / 1_000).toFixed(1)}k`;
    return `${tick}`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl">
          <p className="text-xs font-bold text-slate-300 mb-1.5 border-b border-slate-700/60 pb-1">{label}</p>
          {payload.map((p: any, idx: number) => {
            const val = p.value;
            const isRevenue = type === 'monthly' || type === 'yearly' || type === 'status' || type === 'room' || type === 'breakdown';
            const formattedVal = typeof val === 'number' && isRevenue && val >= 1000 ? `${val.toLocaleString('vi-VN')} ₫` : typeof val === 'number' ? val.toLocaleString('vi-VN') : val;
            return (
              <div key={idx} className="flex items-center justify-between gap-4 text-xs py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: p.color || p.payload.fill }} />
                  <span className="text-slate-400 font-medium">{p.name || p.payload.label || 'Giá trị'}:</span>
                </div>
                <span className="text-white font-extrabold">{formattedVal}</span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (type) {
      case 'monthly':
        return (
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#5B5FEF" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#5B5FEF" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={formatYAxis} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              name="Doanh thu"
              stroke="#5B5FEF"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorMonthly)"
            />
          </AreaChart>
        );

      case 'yearly':
        return (
          <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={formatYAxis} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Doanh thu" fill="#06b6d4" radius={[6, 6, 0, 0]} maxBarSize={50} />
          </BarChart>
        );

      case 'contracts':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-ct-${index}`} fill={CONTRACT_COLORS[index % CONTRACT_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        );

      case 'status':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        );

      case 'breakdown':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-bd-${index}`} fill={BREAKDOWN_COLORS[index % BREAKDOWN_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        );

      case 'gender':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={6}
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-gender-${index}`} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        );

      case 'roomType':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              nameKey="label"
            >
              {data.map((_, index) => (
                <Cell key={`cell-rt-${index}`} fill={ROOMTYPE_COLORS[index % ROOMTYPE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        );

      case 'room':
        return (
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={formatYAxis} />
            <YAxis type="category" dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Doanh số" fill="#5B5FEF" radius={[0, 4, 4, 0]} maxBarSize={20} />
          </BarChart>
        );

      case 'faculty':
        return (
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 10, left: 40, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={formatCountYAxis} />
            <YAxis type="category" dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Số sinh viên" fill="#10b981" radius={[0, 4, 4, 0]} maxBarSize={20} />
          </BarChart>
        );

      default:
        return null;
    }
  };

  const isPieChart = type === 'status' || type === 'breakdown' || type === 'gender' || type === 'roomType';

  return (
    <div className={`w-full ${isPieChart ? 'h-64 sm:h-72' : 'h-80'} bg-slate-800/40 border border-slate-700/50 rounded-2xl p-4 shadow-lg flex items-center justify-center`}>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart() || <div className="text-slate-500 text-sm flex items-center justify-center h-full">Không có dữ liệu biểu đồ.</div>}
      </ResponsiveContainer>
    </div>
  );
};
export default RevenueChart;
