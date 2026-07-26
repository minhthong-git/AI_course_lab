import React, { useEffect, useState } from 'react';
import { invoiceService } from '@/services/invoiceService';
import { StatisticCard } from '@/components/admin/StatisticCard';
import { RevenueChart, COLORS, BREAKDOWN_COLORS, GENDER_COLORS, ROOMTYPE_COLORS, CONTRACT_COLORS } from '@/components/admin/RevenueChart';
import { ExportButton } from '@/components/admin/ExportButton';
import './RevenueStatisticsPage.css';

const RevenueStatisticsPage: React.FC = () => {
  const [stats, setStats] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'buildings' | 'contracts' | 'revenue'>('overview');

  const fetchStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await invoiceService.getStatistics();
      setStats(res.data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Không thể tải dữ liệu thống kê');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleExportExcel = async (reportType: string) => {
    try {
      await invoiceService.exportExcel({ reportType });
    } catch (err) {
      alert('Lỗi xuất tệp thống kê doanh thu');
    }
  };

  const handleExportPdf = async () => {
    try {
      await invoiceService.exportPdf({});
    } catch (err) {
      alert('Lỗi xuất tệp PDF');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="spinner" />
        <p className="text-slate-400 text-sm font-medium animate-pulse">Đang tải dữ liệu báo cáo & thống kê tổng hợp...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-8 text-center bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl max-w-xl mx-auto my-12">
        <p className="text-lg font-bold">⚠️ Lỗi tải dữ liệu</p>
        <p className="text-sm mt-1">{error}</p>
        <button onClick={fetchStats} className="mt-5 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold text-white transition-all shadow-md">
          Thử lại
        </button>
      </div>
    );
  }

  // ── Data mappings for Charts ──────────────────────────────────────────────
  const chartMonthly = (stats.monthlyRevenue || []).map((item: any) => ({
    label: item.month,
    value: item.amount,
  }));

  const chartYearly = (stats.yearlyRevenue || []).map((item: any) => ({
    label: String(item.year),
    value: item.amount,
  }));

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return 'Đã thu';
      case 'OVERDUE': return 'Quá hạn';
      case 'UNPAID': return 'Chưa thu';
      case 'PARTIAL': return 'Thu một phần';
      default: return status;
    }
  };

  const chartStatus = (stats.revenueByStatus || []).map((item: any) => ({
    label: getStatusLabel(item.status),
    value: item.amount,
  }));

  const chartRoom = (stats.revenueByRoom || []).map((item: any) => ({
    label: `Phòng ${item.roomNumber}`,
    value: item.amount,
  }));

  const chartGender = (stats.studentStats?.genderDistribution || []).map((item: any) => ({
    label: item.gender,
    value: item.count,
  }));

  const chartFaculty = (stats.studentStats?.facultyStats || []).map((item: any) => ({
    label: item.faculty,
    value: item.count,
  }));

  const chartRoomType = (stats.roomTypeStats || []).map((item: any) => ({
    label: item.label,
    value: item.roomsCount,
  }));

  const chartContracts = (stats.contractStats?.contractDurationStats || []).map((item: any) => ({
    label: item.label,
    value: item.count,
  }));

  const chartBreakdown = [
    { label: 'Tiền thuê phòng', value: stats.revenueBreakdown?.roomFee || 0 },
    { label: 'Tiền điện', value: stats.revenueBreakdown?.electricityFee || 0 },
    { label: 'Tiền nước', value: stats.revenueBreakdown?.waterFee || 0 },
    { label: 'Phí dịch vụ', value: stats.revenueBreakdown?.serviceFee || 0 },
  ].filter(item => item.value > 0);

  // Totals for summary badges
  const totalRoomsCount = (stats.buildingStats || []).reduce((acc: number, b: any) => acc + b.totalRooms, 0);
  const totalBedsCount = (stats.buildingStats || []).reduce((acc: number, b: any) => acc + b.totalBeds, 0);
  const occupiedBedsCount = (stats.buildingStats || []).reduce((acc: number, b: any) => acc + b.occupiedBeds, 0);
  const availableBedsCount = (stats.buildingStats || []).reduce((acc: number, b: any) => acc + b.availableBeds, 0);
  const overallOccupancyRate = totalBedsCount > 0 ? Math.round((occupiedBedsCount / totalBedsCount) * 100) : 0;

  const malePercent = stats.studentStats?.genderDistribution?.find((g: any) => g.gender === 'Nam')?.percentage || 0;
  const femalePercent = stats.studentStats?.genderDistribution?.find((g: any) => g.gender === 'Nữ')?.percentage || 0;
  const maleCount = stats.studentStats?.genderDistribution?.find((g: any) => g.gender === 'Nam')?.count || 0;
  const femaleCount = stats.studentStats?.genderDistribution?.find((g: any) => g.gender === 'Nữ')?.count || 0;

  return (
    <div className="revenue-stats-page max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/40 border border-slate-700/50 p-6 rounded-2xl backdrop-blur-md shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Báo cáo & Thống kê tổng hợp</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1.5 leading-relaxed">
            Theo dõi tổng quan sinh viên đăng ký, tỷ lệ lấp đầy tòa nhà, học kỳ và hiệu quả doanh thu KTX.
          </p>
        </div>
        <div>
          <ExportButton onExportExcel={handleExportExcel} onExportPdf={handleExportPdf} />
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="stats-tabs">
        <button
          onClick={() => setActiveTab('overview')}
          className={`stats-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
        >
          <span>👨‍🎓</span>
          <span>Sinh viên & Đăng ký</span>
        </button>
        <button
          onClick={() => setActiveTab('buildings')}
          className={`stats-tab-btn ${activeTab === 'buildings' ? 'active' : ''}`}
        >
          <span>🏢</span>
          <span>Tòa nhà & Lấp đầy</span>
        </button>
        <button
          onClick={() => setActiveTab('contracts')}
          className={`stats-tab-btn ${activeTab === 'contracts' ? 'active' : ''}`}
        >
          <span>📜</span>
          <span>Hợp đồng & Lưu trú</span>
        </button>
        <button
          onClick={() => setActiveTab('revenue')}
          className={`stats-tab-btn ${activeTab === 'revenue' ? 'active' : ''}`}
        >
          <span>💰</span>
          <span>Doanh thu & Tài chính</span>
        </button>
      </div>

      {/* ── TAB 1: OVERVIEW & STUDENTS ───────────────────────────────────────── */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fadeIn">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatisticCard
              title="Tổng Lượt Đăng Ký"
              value={`${stats.studentStats?.totalRegistrations || 0} hợp đồng`}
              subtitle={`Danh sách hồ sơ: ${stats.studentStats?.totalStudents || 0} sinh viên`}
              accentClass="text-primary"
              icon={<span>👨‍🎓</span>}
            />
            <StatisticCard
              title="Sinh Viên Đang Ở"
              value={`${stats.studentStats?.activeStudents || 0} sinh viên`}
              subtitle="Đang cư trú thực tế tại KTX"
              accentClass="text-emerald-400"
              icon={<span>🟢</span>}
            />
            <StatisticCard
              title="Tỷ Lệ Nam / Nữ"
              value={`${malePercent}% / ${femalePercent}%`}
              subtitle={`Nam: ${maleCount} | Nữ: ${femaleCount}`}
              accentClass="text-cyan-400"
              icon={<span>⚧️</span>}
            />
            <StatisticCard
              title="Quy Mô Ký Túc Xá"
              value={`${stats.buildingStats?.length || 0} tòa nhà`}
              subtitle={`Tỷ lệ lấp đầy TB: ${overallOccupancyRate}%`}
              accentClass="text-amber-400"
              icon={<span>🏛️</span>}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gender Distribution */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>⚧️</span> Phân bổ giới tính sinh viên KTX
                </h3>
                <span className="text-xs bg-slate-700/60 text-slate-300 px-3 py-1 rounded-full font-semibold">
                  Tổng {stats.studentStats?.totalStudents || 0} sinh viên
                </span>
              </div>
              <RevenueChart type="gender" data={chartGender} />
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-700/40">
                {(stats.studentStats?.genderDistribution || []).map((g: any, idx: number) => (
                  <div key={idx} className="bg-slate-800/80 border border-slate-700/50 p-3 rounded-xl text-center">
                    <span className="text-xs text-slate-400 block font-medium flex items-center justify-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: GENDER_COLORS[idx % GENDER_COLORS.length] }} />
                      {g.gender}
                    </span>
                    <span className="text-lg font-bold text-white mt-0.5 block">{g.count} <span className="text-xs font-normal text-slate-400">({g.percentage}%)</span></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Faculties */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🎓</span> Top Khoa / Chuyên ngành có sinh viên ở KTX
                </h3>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full font-semibold">
                  Phổ biến nhất
                </span>
              </div>
              <RevenueChart type="faculty" data={chartFaculty} />
            </div>
          </div>

          {/* Detailed Faculty Table */}
          <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>📋</span> Chi tiết phân bổ sinh viên theo các Khoa đào tạo
            </h3>
            <div className="overflow-x-auto border border-slate-700/50 rounded-xl bg-slate-800/40">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50 text-slate-400 font-semibold uppercase bg-slate-800/80">
                    <th className="px-6 py-3">Thứ tự</th>
                    <th className="px-6 py-3">Tên Khoa / Ngành học</th>
                    <th className="px-6 py-3 text-right">Số lượng sinh viên</th>
                    <th className="px-6 py-3 text-right">Tỷ lệ chiếm (%)</th>
                    <th className="px-6 py-3 text-right">Mức độ phổ biến</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-slate-300">
                  {(stats.studentStats?.facultyStats || []).map((item: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-700/20 transition-colors">
                      <td className="px-6 py-3.5 font-bold text-slate-400">#{idx + 1}</td>
                      <td className="px-6 py-3.5 font-medium text-white">{item.faculty}</td>
                      <td className="px-6 py-3.5 text-right font-bold text-emerald-400">{item.count} SV</td>
                      <td className="px-6 py-3.5 text-right font-semibold text-slate-300">{item.percentage}%</td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="w-24 bg-slate-700/60 h-2 rounded-full overflow-hidden ml-auto inline-block align-middle">
                          <div className="bg-gradient-to-r from-primary to-emerald-400 h-full rounded-full" style={{ width: `${Math.min(100, item.percentage * 3)}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: BUILDINGS & OCCUPANCY ────────────────────────────────────── */}
      {activeTab === 'buildings' && (
        <div className="space-y-8 animate-fadeIn">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatisticCard
              title="Tổng Số Phòng"
              value={`${totalRoomsCount} phòng`}
              subtitle="Trên toàn bộ hệ thống KTX"
              accentClass="text-primary"
              icon={<span>🚪</span>}
            />
            <StatisticCard
              title="Sức Chứa Tối Đa"
              value={`${totalBedsCount} giường`}
              subtitle="Quy mô tiếp nhận sinh viên"
              accentClass="text-indigo-400"
              icon={<span>🛏️</span>}
            />
            <StatisticCard
              title="Giường Đang Sử Dụng"
              value={`${occupiedBedsCount} giường`}
              subtitle={`Tỷ lệ lấp đầy chung: ${overallOccupancyRate}%`}
              accentClass="text-emerald-400"
              icon={<span>👤</span>}
            />
            <StatisticCard
              title="Giường Trống Sẵn Sàng"
              value={`${availableBedsCount} giường`}
              subtitle="Có thể bố trí cho sinh viên thuê"
              accentClass="text-amber-400"
              icon={<span>✨</span>}
            />
          </div>

          {/* Building Cards Grid */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>🏢</span> Tình trạng lấp đầy từng Tòa nhà KTX
            </h3>
            <div className="building-grid">
              {(stats.buildingStats || []).map((b: any) => {
                const isHigh = b.occupancyRate >= 80;
                const isMedium = b.occupancyRate >= 50 && b.occupancyRate < 80;
                const barColor = isHigh ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : isMedium ? 'bg-gradient-to-r from-amber-500 to-yellow-400' : 'bg-gradient-to-r from-primary to-indigo-400';
                return (
                  <div key={b.id} className="building-stat-card group">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xl font-extrabold text-white group-hover:text-primary transition-colors">{b.name}</h4>
                        <span className="text-xs text-slate-400 mt-0.5 inline-block">{b.genderType}</span>
                      </div>
                      <span className={`text-sm font-extrabold px-3 py-1 rounded-full ${isHigh ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : isMedium ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'bg-primary/10 text-primary border border-primary/30'}`}>
                        {b.occupancyRate}%
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-400">
                        <span>Lấp đầy</span>
                        <span>{b.occupiedBeds} / {b.totalBeds} giường</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className={`progress-bar-fill ${barColor}`} style={{ width: `${Math.min(100, b.occupancyRate)}%` }} />
                      </div>
                    </div>

                    {/* Stat Badges */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700/50 text-center text-xs">
                      <div className="bg-slate-800/90 p-2 rounded-xl border border-slate-700/40">
                        <span className="text-slate-400 block font-medium">Đang ở</span>
                        <span className="font-bold text-emerald-400 mt-0.5 block">{b.occupiedBeds}</span>
                      </div>
                      <div className="bg-slate-800/90 p-2 rounded-xl border border-slate-700/40">
                        <span className="text-slate-400 block font-medium">Trống</span>
                        <span className="font-bold text-amber-400 mt-0.5 block">{b.availableBeds}</span>
                      </div>
                      <div className="bg-slate-800/90 p-2 rounded-xl border border-slate-700/40">
                        <span className="text-slate-400 block font-medium">Bảo trì</span>
                        <span className="font-bold text-rose-400 mt-0.5 block">{b.maintenanceBeds}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Room Type & Comparison Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Room Type Donut */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4 lg:col-span-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>🛌</span> Cơ cấu theo loại phòng
              </h3>
              <RevenueChart type="roomType" data={chartRoomType} />
              <div className="space-y-2 pt-2">
                {(stats.roomTypeStats || []).map((rt: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/40">
                    <span className="text-slate-300 font-medium flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: ROOMTYPE_COLORS[idx % ROOMTYPE_COLORS.length] }} />
                      {rt.label}
                    </span>
                    <span className="text-white font-bold">{rt.roomsCount} phòng <span className="text-slate-400">({rt.occupancyRate}%)</span></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Building Table */}
            <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4 lg:col-span-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>📊</span> Bảng so sánh chỉ số giữa các Tòa nhà
              </h3>
              <div className="overflow-x-auto border border-slate-700/50 rounded-xl bg-slate-800/40">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-700/50 text-slate-400 font-semibold uppercase bg-slate-800/80">
                      <th className="px-5 py-3">Tòa nhà</th>
                      <th className="px-5 py-3">Loại KTX</th>
                      <th className="px-5 py-3 text-right">Phòng</th>
                      <th className="px-5 py-3 text-right">Giường</th>
                      <th className="px-5 py-3 text-right">Đang ở</th>
                      <th className="px-5 py-3 text-right">Trống</th>
                      <th className="px-5 py-3 text-right">Tỷ lệ (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/40 text-slate-300">
                    {(stats.buildingStats || []).map((b: any) => (
                      <tr key={b.id} className="hover:bg-slate-700/20 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-white">{b.name}</td>
                        <td className="px-5 py-3.5 text-slate-400">{b.genderType}</td>
                        <td className="px-5 py-3.5 text-right font-medium">{b.totalRooms}</td>
                        <td className="px-5 py-3.5 text-right font-medium">{b.totalBeds}</td>
                        <td className="px-5 py-3.5 text-right font-bold text-emerald-400">{b.occupiedBeds}</td>
                        <td className="px-5 py-3.5 text-right font-bold text-amber-400">{b.availableBeds}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${b.occupancyRate >= 80 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-primary/10 text-primary'}`}>
                            {b.occupancyRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 3: CONTRACTS & RESIDENCY ────────────────────────────────────── */}
      {activeTab === 'contracts' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-transparent border border-blue-500/30 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-sm text-slate-300 shadow-lg">
            <span className="text-2xl shrink-0 mt-0.5">📜</span>
            <div>
              <h4 className="font-bold text-white text-base mb-1">Thống kê & Quản lý vòng đời Hợp đồng lưu trú</h4>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                Theo dõi tình trạng ký kết, thời hạn ở thực tế của sinh viên tại ký túc xá. Hệ thống phân loại chu kỳ thuê phổ biến và cung cấp danh sách cảnh báo các hợp đồng sắp hết hạn trong 30 ngày để Ban quản lý kịp thời gia hạn hoặc thanh lý.
              </p>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatisticCard
              title="Tổng Hợp Đồng Đã Lập"
              value={`${stats.contractStats?.totalContracts || 0} hợp đồng`}
              subtitle="Tổng số lượt ký kết từ trước tới nay"
              accentClass="text-blue-400"
              icon={<span>📝</span>}
            />
            <StatisticCard
              title="Hợp Đồng Đang Hiệu Lực"
              value={`${stats.contractStats?.activeContracts || 0} hợp đồng`}
              subtitle="Sinh viên đang cư trú hợp lệ"
              accentClass="text-emerald-400"
              icon={<span>✅</span>}
            />
            <StatisticCard
              title="Hợp Đồng Hết Hạn/Đã Hủy"
              value={`${stats.contractStats?.expiredContracts || 0} hợp đồng`}
              subtitle="Lưu trữ trong lịch sử hệ thống"
              accentClass="text-slate-400"
              icon={<span>📦</span>}
            />
            <StatisticCard
              title="Sắp Hết Hạn (Trong 30 ngày)"
              value={`${stats.contractStats?.expiringSoonCount || 0} hợp đồng`}
              subtitle="Cần liên hệ gia hạn hoặc trả phòng"
              accentClass={stats.contractStats?.expiringSoonCount ? "text-rose-400" : "text-amber-400"}
              icon={<span>⏰</span>}
            />
          </div>

          {/* Duration Distribution Chart */}
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>🥧</span> Phân bổ thời hạn thuê phòng phổ biến
            </h3>
            <RevenueChart type="contracts" data={chartContracts} />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-700/40 text-center text-xs">
              {(stats.contractStats?.contractDurationStats || []).map((dur: any, idx: number) => (
                <div key={dur.label} className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/40 flex items-center justify-between">
                  <span className="text-slate-400 font-medium flex items-center gap-1.5 text-left">
                    <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: CONTRACT_COLORS[idx % CONTRACT_COLORS.length] }} />
                    {dur.label}
                  </span>
                  <span className="font-bold text-white shrink-0 ml-2">{dur.count} HĐ <span className="text-slate-400 font-normal">({dur.percentage}%)</span></span>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Contracts Table */}
          <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>📑</span> Danh sách Hợp đồng lưu trú đang hiệu lực & Sắp đến hạn
              </h3>
              <span className="text-xs text-slate-400 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/50 w-fit">
                Hiển thị top 10 hợp đồng sắp đến hạn thanh lý nhất
              </span>
            </div>
            <div className="overflow-x-auto border border-slate-700/50 rounded-xl bg-slate-800/40">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50 text-slate-400 font-semibold uppercase bg-slate-800/80">
                    <th className="px-6 py-3">Sinh viên</th>
                    <th className="px-6 py-3">Phòng / Tòa</th>
                    <th className="px-6 py-3">Ngày bắt đầu</th>
                    <th className="px-6 py-3">Ngày kết thúc</th>
                    <th className="px-6 py-3 text-right">Phí tháng</th>
                    <th className="px-6 py-3 text-center">Thời gian còn lại</th>
                    <th className="px-6 py-3 text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-slate-300">
                  {(stats.contractStats?.expiringList || []).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                        Chưa có hợp đồng nào đang hiệu lực cần ghi nhận.
                      </td>
                    </tr>
                  ) : (
                    (stats.contractStats?.expiringList || []).map((c: any) => {
                      const isExpiring = c.daysRemaining >= 0 && c.daysRemaining <= 30;
                      const isExpired = c.daysRemaining < 0;
                      return (
                        <tr key={c.id} className="hover:bg-slate-700/20 transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="font-bold text-white">{c.studentName}</div>
                            <div className="text-xs text-slate-400">{c.studentCode} • {c.phone}</div>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="font-bold text-indigo-300">Phòng {c.roomNumber}</span>
                            <div className="text-xs text-slate-400">Tòa {c.buildingName}</div>
                          </td>
                          <td className="px-6 py-3.5 text-slate-400">
                            {new Date(c.startDate).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="px-6 py-3.5 font-medium text-slate-300">
                            {new Date(c.endDate).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="px-6 py-3.5 text-right font-bold text-emerald-400">
                            {(c.monthlyFee || 0).toLocaleString('vi-VN')} ₫
                          </td>
                          <td className="px-6 py-3.5 text-center font-semibold">
                            {isExpired ? (
                              <span className="text-rose-400">Đã quá hạn {Math.abs(c.daysRemaining)} ngày</span>
                            ) : isExpiring ? (
                              <span className="text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/30">
                                ⚠️ Còn {c.daysRemaining} ngày
                              </span>
                            ) : (
                              <span className="text-emerald-400">Còn {c.daysRemaining} ngày</span>
                            )}
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                              Đang ở
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 4: REVENUE & FINANCIALS ─────────────────────────────────────── */}
      {activeTab === 'revenue' && (
        <div className="space-y-8 animate-fadeIn">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatisticCard
              title="Tổng Doanh Thu Phát Sinh"
              value={`${(stats.totalRevenue || 0).toLocaleString('vi-VN')} đ`}
              subtitle="Doanh số ghi nhận trên hệ thống"
              trend={{ value: stats.revenueGrowthPercent || 0, isPositive: (stats.revenueGrowthPercent || 0) >= 0 }}
              accentClass="text-primary"
              icon={<span>📊</span>}
            />
            <StatisticCard
              title="Doanh Thu Đã Thu"
              value={`${(stats.paidRevenue || 0).toLocaleString('vi-VN')} đ`}
              subtitle="Doanh thu thực tế đã thu hồi"
              accentClass="text-emerald-400"
              icon={<span>💰</span>}
            />
            <StatisticCard
              title="Dư Nợ Chưa Thu"
              value={`${(stats.unpaidRevenue || 0).toLocaleString('vi-VN')} đ`}
              subtitle="Các hóa đơn chưa đóng"
              accentClass="text-amber-400"
              icon={<span>⏳</span>}
            />
            <StatisticCard
              title="Hóa Đơn Quá Hạn"
              value={stats.overdueInvoices || 0}
              subtitle="Hóa đơn quá kỳ hạn thanh toán"
              accentClass="text-rose-400"
              icon={<span>⚠️</span>}
            />
          </div>

          {/* Charts Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <span className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>📈</span> Doanh thu theo tháng
              </span>
              <RevenueChart type="monthly" data={chartMonthly} />
            </div>

            {/* Status Distribution */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <span className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>🥧</span> Phân bổ theo trạng thái thanh toán
              </span>
              <RevenueChart type="status" data={chartStatus} />
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/40 text-center text-xs">
                {(stats.revenueByStatus || []).map((st: any, idx: number) => (
                  <div key={st.status} className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/40 flex items-center justify-between">
                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      {getStatusLabel(st.status)}
                    </span>
                    <span className="font-bold text-white">{st.amount.toLocaleString('vi-VN')} ₫ <span className="text-slate-400 font-normal">({st.count} HĐ)</span></span>
                  </div>
                ))}
              </div>
            </div>

            {/* Revenue Breakdown by Fee Type */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <span className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>💡</span> Cấu trúc nguồn thu thực tế (Đã thu)
              </span>
              <RevenueChart type="breakdown" data={chartBreakdown} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-700/40 text-center text-xs">
                <div className="bg-slate-800/80 p-2 rounded-xl">
                  <span className="text-slate-400 block flex items-center justify-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: BREAKDOWN_COLORS[0] }} />Tiền phòng</span>
                  <span className="font-bold text-emerald-400 mt-0.5 block">{(stats.revenueBreakdown?.roomFee || 0).toLocaleString('vi-VN')} ₫</span>
                </div>
                <div className="bg-slate-800/80 p-2 rounded-xl">
                  <span className="text-slate-400 block flex items-center justify-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: BREAKDOWN_COLORS[1] }} />Tiền điện</span>
                  <span className="font-bold text-blue-400 mt-0.5 block">{(stats.revenueBreakdown?.electricityFee || 0).toLocaleString('vi-VN')} ₫</span>
                </div>
                <div className="bg-slate-800/80 p-2 rounded-xl">
                  <span className="text-slate-400 block flex items-center justify-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: BREAKDOWN_COLORS[2] }} />Tiền nước</span>
                  <span className="font-bold text-cyan-400 mt-0.5 block">{(stats.revenueBreakdown?.waterFee || 0).toLocaleString('vi-VN')} ₫</span>
                </div>
                <div className="bg-slate-800/80 p-2 rounded-xl">
                  <span className="text-slate-400 block flex items-center justify-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full inline-block shrink-0 shadow-sm" style={{ backgroundColor: BREAKDOWN_COLORS[3] }} />Dịch vụ</span>
                  <span className="font-bold text-amber-400 mt-0.5 block">{(stats.revenueBreakdown?.serviceFee || 0).toLocaleString('vi-VN')} ₫</span>
                </div>
              </div>
            </div>

            {/* Top Rooms */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
              <span className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>🏆</span> Top 10 phòng phát sinh cao nhất
              </span>
              <RevenueChart type="room" data={chartRoom} />
            </div>

            {/* Yearly Revenue */}
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4 lg:col-span-2">
              <span className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>📆</span> Doanh thu theo năm học
              </span>
              <RevenueChart type="yearly" data={chartYearly} />
            </div>
          </div>

          {/* Table grid for detailed data */}
          <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>📑</span> Bảng chi tiết doanh thu từng tháng
            </h3>
            <div className="overflow-x-auto border border-slate-700/50 rounded-xl bg-slate-800/40">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-700/50 text-slate-400 font-semibold uppercase bg-slate-800/80">
                    <th className="px-6 py-3">Tháng kỳ hóa đơn</th>
                    <th className="px-6 py-3 text-right">Tổng doanh thu phát sinh</th>
                    <th className="px-6 py-3 text-right">Trạng thái ghi nhận</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-slate-300">
                  {(stats.monthlyRevenue || []).map((item: any) => (
                    <tr key={item.month} className="hover:bg-slate-700/20 transition-colors">
                      <td className="px-6 py-3.5 font-medium text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        Tháng {item.month}
                      </td>
                      <td className="px-6 py-3.5 text-right font-bold text-emerald-400">
                        {item.amount.toLocaleString('vi-VN')} ₫
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Đã thu hồi (Rule 8)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RevenueStatisticsPage;
