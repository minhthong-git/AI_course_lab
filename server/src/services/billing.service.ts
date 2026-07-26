import { prisma } from '@/config/db';
import { InvoiceRepository } from '@/repositories/invoice.repository';
import { UtilityRepository } from '@/repositories/utility.repository';
import { AppError } from '@/middleware/errorHandler';
import { PaymentStatus } from '@/types';
import { notificationService } from '@/services/notification.service';

export class BillingService {
  private invoiceRepository: InvoiceRepository;
  private utilityRepository: UtilityRepository;

  constructor() {
    this.invoiceRepository = new InvoiceRepository();
    this.utilityRepository = new UtilityRepository();
  }

  // Calculate utility fees and total amounts
  calculateInvoice(data: {
    roomFee: number;
    previousElectric: number;
    currentElectric: number;
    previousWater: number;
    currentWater: number;
    electricPrice: number;
    waterPrice: number;
    serviceFee: number;
  }) {
    const electricUsed = Math.max(0, data.currentElectric - data.previousElectric);
    const waterUsed = Math.max(0, data.currentWater - data.previousWater);

    const electricityFee = electricUsed * data.electricPrice;
    const waterFee = waterUsed * data.waterPrice;

    const totalAmount = data.roomFee + electricityFee + waterFee + data.serviceFee;

    return {
      electricUsed,
      waterUsed,
      electricityFee,
      waterFee,
      totalAmount,
    };
  }

  // Generate monthly utility reading & invoice
  async generateMonthlyInvoice(data: {
    roomId: string;
    billingMonth: number;
    billingYear: number;
    currentElectric: number;
    currentWater: number;
    electricPrice: number;
    waterPrice: number;
    serviceFee: number;
  }) {
    const { roomId, billingMonth, billingYear } = data;

    // 1. Prevent duplicate invoice for same room/month/year
    const existingInvoice = await this.invoiceRepository.findByRoomMonthYear(roomId, billingMonth, billingYear);
    if (existingInvoice) {
      throw new AppError(`Hóa đơn cho phòng này trong tháng ${billingMonth}/${billingYear} đã được lập.`, 400);
    }

    const existingReading = await this.utilityRepository.findByRoomMonthYear(roomId, billingMonth, billingYear);
    if (existingReading) {
      throw new AppError(`Chỉ số điện nước cho phòng này trong tháng ${billingMonth}/${billingYear} đã được ghi.`, 400);
    }

    // 2. Find room and active contract
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) {
      throw new AppError('Phòng không tồn tại.', 404);
    }

    const activeContract = await prisma.contract.findFirst({
      where: { bed: { roomId }, status: 'ACTIVE' },
    });

    if (!activeContract) {
      throw new AppError('Không tìm thấy hợp đồng đang hoạt động cho phòng này. Không thể lập hóa đơn.', 400);
    }

    // 3. Find latest reading to get previous values
    const latestReading = await this.utilityRepository.findLatestByRoom(roomId);
    const previousElectric = latestReading ? latestReading.currentElectric : 0;
    const previousWater = latestReading ? latestReading.currentWater : 0;

    if (data.currentElectric < previousElectric) {
      throw new AppError(`Chỉ số điện mới (${data.currentElectric}) không được nhỏ hơn chỉ số cũ (${previousElectric}).`, 400);
    }
    if (data.currentWater < previousWater) {
      throw new AppError(`Chỉ số nước mới (${data.currentWater}) không được nhỏ hơn chỉ số cũ (${previousWater}).`, 400);
    }

    // 4. Auto calculate utility fees and total amount
    const calculations = this.calculateInvoice({
      roomFee: room.pricePerMonth,
      previousElectric,
      currentElectric: data.currentElectric,
      previousWater,
      currentWater: data.currentWater,
      electricPrice: data.electricPrice,
      waterPrice: data.waterPrice,
      serviceFee: data.serviceFee,
    });

    // 5. Due date is 10 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 10);

    // Save using transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create Utility Reading
      const reading = await tx.utilityReading.create({
        data: {
          roomId,
          billingMonth,
          billingYear,
          previousElectric,
          currentElectric: data.currentElectric,
          electricUsed: calculations.electricUsed,
          previousWater,
          currentWater: data.currentWater,
          waterUsed: calculations.waterUsed,
          electricPrice: data.electricPrice,
          waterPrice: data.waterPrice,
        },
      });

      // Create Invoice
      const invoice = await tx.invoice.create({
        data: {
          roomId,
          contractId: activeContract.id,
          billingMonth,
          billingYear,
          roomFee: room.pricePerMonth,
          electricityFee: calculations.electricityFee,
          waterFee: calculations.waterFee,
          serviceFee: data.serviceFee,
          totalAmount: calculations.totalAmount,
          paymentStatus: 'UNPAID',
          dueDate,
        },
        include: {
          room: { select: { roomNumber: true } },
          contract: {
            include: {
              student: { include: { user: { select: { fullName: true, studentId: true } } } },
            },
          },
        },
      });

      return { reading, invoice };
    });

    // Trigger notification (fire-and-forget)
    notificationService.onInvoiceCreated(result.invoice).catch(() => {});

    return result;
  }

  // Generate invoice based on previously saved utility reading (decoupled flow)
  async generateInvoiceFromReading(roomId: string, billingMonth: number, billingYear: number, serviceFee = 0) {
    // 1. Prevent duplicate invoice for same room/month/year (Rule 2)
    const existingInvoice = await this.invoiceRepository.findByRoomMonthYear(roomId, billingMonth, billingYear);
    if (existingInvoice) {
      throw new AppError(`Hóa đơn cho phòng này trong tháng ${billingMonth}/${billingYear} đã được lập.`, 400);
    }

    // 2. Fetch the utility reading (Rule 4: "Cannot generate invoice if utility reading is missing")
    const utilityReading = await this.utilityRepository.findByRoomMonthYear(roomId, billingMonth, billingYear);
    if (!utilityReading) {
      throw new AppError(`Không tìm thấy chỉ số điện nước ghi nhận cho tháng ${billingMonth}/${billingYear}. Vui lòng nhập chỉ số điện nước trước.`, 400);
    }

    // 3. Fetch active contract for the room (Rule 1: "Only active contracts can generate invoices")
    const activeContract = await prisma.contract.findFirst({
      where: { bed: { roomId }, status: 'ACTIVE' },
    });
    if (!activeContract) {
      throw new AppError('Không tìm thấy hợp đồng đang hoạt động cho phòng này. Không thể lập hóa đơn.', 400);
    }

    // 4. Fetch room to get room price
    const room = await prisma.room.findUnique({ where: { id: roomId } });
    if (!room) {
      throw new AppError('Phòng không tồn tại.', 404);
    }

    // Calculate fees
    const electricityFee = utilityReading.electricUsed * utilityReading.electricPrice;
    const waterFee = utilityReading.waterUsed * utilityReading.waterPrice;
    const totalAmount = room.pricePerMonth + electricityFee + waterFee + serviceFee;

    // Due date is 10 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 10);

    const invoice = await prisma.invoice.create({
      data: {
        roomId,
        contractId: activeContract.id,
        billingMonth,
        billingYear,
        roomFee: room.pricePerMonth,
        electricityFee,
        waterFee,
        serviceFee,
        totalAmount,
        paymentStatus: 'UNPAID',
        dueDate,
      },
      include: {
        room: { select: { roomNumber: true } },
        contract: {
          include: {
            student: { include: { user: { select: { fullName: true, studentId: true } } } },
          },
        },
      },
    });

    // Trigger notification (fire-and-forget)
    notificationService.onInvoiceCreated(invoice).catch(() => {});

    return invoice;
  }

  // Update payment status
  async updatePaymentStatus(invoiceId: string, status: PaymentStatus, paidDate?: string | Date) {
    const invoice = await this.invoiceRepository.findById(invoiceId);
    if (!invoice) {
      throw new AppError('Hóa đơn không tồn tại.', 404);
    }

    const updatedPaidDate = status === PaymentStatus.PAID ? (paidDate ? new Date(paidDate) : new Date()) : null;

    const updated = await this.invoiceRepository.updateInvoice(invoiceId, {
      paymentStatus: status,
      paidDate: updatedPaidDate,
    });

    // Trigger notification on PAID (fire-and-forget)
    if (status === PaymentStatus.PAID) {
      notificationService.onInvoicePaid(invoiceId).catch(() => {});
      
      // If this is the initial payment for an AWAITING_PAYMENT contract, activate it
      if (invoice.contractId) {
        const contract = await prisma.contract.findUnique({ 
          where: { id: invoice.contractId },
          include: { bed: { include: { room: true } } }
        });
        
        if (contract && contract.status === 'AWAITING_PAYMENT') {
          await prisma.$transaction([
            prisma.contract.update({ where: { id: contract.id }, data: { status: 'ACTIVE' } }),
            prisma.bed.update({ where: { id: contract.bedId }, data: { status: 'OCCUPIED' } }),
            prisma.room.update({
              where: { id: contract.bed.roomId },
              data: {
                currentOccupancy: { increment: 1 },
                status: contract.bed.room.currentOccupancy + 1 >= contract.bed.room.capacity ? 'FULL' : 'AVAILABLE',
              },
            }),
          ]);
        }
      }
    }

    return updated;
  }

  // Get revenue statistics
  async getRevenueStatistics() {
    const invoices = await this.invoiceRepository.findRevenue();

    let totalRevenue = 0;
    let paidRevenue = 0;
    let unpaidRevenue = 0;
    let totalInvoices = invoices.length;
    let overdueInvoices = 0;

    let totalRoomFee = 0;
    let totalElectricityFee = 0;
    let totalWaterFee = 0;
    let totalServiceFee = 0;

    const monthlyMap: Record<string, number> = {};
    const yearlyMap: Record<number, number> = {};
    const statusMap: Record<string, { amount: number; count: number }> = {};
    const roomMap: Record<string, number> = {};

    const now = new Date();

    for (const inv of invoices) {
      const amount = inv.totalAmount;
      const status = inv.paymentStatus;

      // Unpaid or Overdue checking
      let isOverdue = false;
      if (status !== 'PAID' && new Date(inv.dueDate) < now) {
        isOverdue = true;
        overdueInvoices++;
      }

      totalRevenue += amount;
      if (status === 'PAID') {
        paidRevenue += amount;
        totalRoomFee += inv.roomFee || 0;
        totalElectricityFee += inv.electricityFee || 0;
        totalWaterFee += inv.waterFee || 0;
        totalServiceFee += inv.serviceFee || 0;
      } else {
        unpaidRevenue += amount;
      }

      // Group by status
      const mappedStatus = isOverdue ? 'OVERDUE' : status;
      if (!statusMap[mappedStatus]) {
        statusMap[mappedStatus] = { amount: 0, count: 0 };
      }
      statusMap[mappedStatus].amount += amount;
      statusMap[mappedStatus].count++;

      // Revenue only counts PAID invoices (Rule 8)
      if (status === 'PAID') {
        // Group by Month (YYYY-MM)
        const monthStr = `${inv.billingYear}-${String(inv.billingMonth).padStart(2, '0')}`;
        monthlyMap[monthStr] = (monthlyMap[monthStr] || 0) + amount;

        // Group by Year (YYYY)
        yearlyMap[inv.billingYear] = (yearlyMap[inv.billingYear] || 0) + amount;

        // Group by Room
        const roomNum = inv.room?.roomNumber || 'N/A';
        roomMap[roomNum] = (roomMap[roomNum] || 0) + amount;
      }
    }

    // Sort lists
    const monthlyRevenue = Object.entries(monthlyMap)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));

    const yearlyRevenue = Object.entries(yearlyMap)
      .map(([yearStr, amount]) => ({ year: parseInt(yearStr, 10), amount }))
      .sort((a, b) => a.year - b.year);

    const revenueByStatus = Object.entries(statusMap).map(([status, details]) => ({
      status,
      amount: details.amount,
      count: details.count,
    }));

    const revenueByRoom = Object.entries(roomMap)
      .map(([roomNumber, amount]) => ({ roomNumber, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10); // top 10 rooms

    // Calculate growth % (current month vs previous month)
    let revenueGrowthPercent = 0;
    if (monthlyRevenue.length >= 2) {
      const currMonthAmount = monthlyRevenue[monthlyRevenue.length - 1].amount;
      const prevMonthAmount = monthlyRevenue[monthlyRevenue.length - 2].amount;
      if (prevMonthAmount > 0) {
        revenueGrowthPercent = ((currMonthAmount - prevMonthAmount) / prevMonthAmount) * 100;
      } else {
        revenueGrowthPercent = 100;
      }
    } else if (monthlyRevenue.length === 1) {
      revenueGrowthPercent = 100;
    }

    const revenueBreakdown = {
      roomFee: totalRoomFee,
      electricityFee: totalElectricityFee,
      waterFee: totalWaterFee,
      serviceFee: totalServiceFee,
    };

    // ── 1. Student Statistics & Gender Distribution ─────────────────────────
    const students = await prisma.student.findMany({
      select: { gender: true, status: true, faculty: true },
    });
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'ACTIVE').length;
    const inactiveStudents = totalStudents - activeStudents;

    const contractsCount = await prisma.contract.count();

    const genderCountMap: Record<string, number> = { MALE: 0, FEMALE: 0, OTHER: 0 };
    const facultyMap: Record<string, number> = {};

    students.forEach(s => {
      const g = s.gender ? s.gender.toUpperCase() : 'OTHER';
      genderCountMap[g] = (genderCountMap[g] || 0) + 1;

      const f = (s.faculty && s.faculty.trim()) ? s.faculty.trim() : 'Khoa Khác / Chưa chọn';
      facultyMap[f] = (facultyMap[f] || 0) + 1;
    });

    const genderLabelMap: Record<string, string> = {
      MALE: 'Nam',
      FEMALE: 'Nữ',
      OTHER: 'Khác',
    };

    const genderDistribution = Object.entries(genderCountMap).map(([key, count]) => ({
      gender: genderLabelMap[key] || key,
      count,
      percentage: totalStudents > 0 ? Math.round((count / totalStudents) * 1000) / 10 : 0,
    }));

    const facultyStats = Object.entries(facultyMap)
      .map(([faculty, count]) => ({
        faculty,
        count,
        percentage: totalStudents > 0 ? Math.round((count / totalStudents) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // top 8 faculties

    const studentStats = {
      totalStudents,
      activeStudents,
      inactiveStudents,
      totalRegistrations: contractsCount,
      genderDistribution,
      facultyStats,
    };

    // ── 2. Building Statistics & Occupancy ──────────────────────────────────
    const buildingsData = await prisma.building.findMany({
      include: {
        rooms: {
          include: {
            beds: true,
          },
        },
      },
    });

    const buildingStats = buildingsData.map(b => {
      const totalRooms = b.rooms.length;
      let totalBeds = 0;
      let occupiedBeds = 0;
      let availableBeds = 0;
      let maintenanceBeds = 0;

      b.rooms.forEach(r => {
        totalBeds += r.beds.length;
        r.beds.forEach(bed => {
          if (bed.status === 'OCCUPIED') occupiedBeds++;
          else if (bed.status === 'MAINTENANCE') maintenanceBeds++;
          else availableBeds++;
        });
      });

      const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 1000) / 10 : 0;
      return {
        id: b.id,
        name: b.name,
        genderType: b.genderType === 'MALE' ? 'Ký túc xá Nam' : b.genderType === 'FEMALE' ? 'Ký túc xá Nữ' : 'Hỗn hợp',
        totalRooms,
        totalBeds,
        occupiedBeds,
        availableBeds,
        maintenanceBeds,
        occupancyRate,
      };
    });

    // ── 3. Room Type Statistics ─────────────────────────────────────────────
    const roomTypeMap: Record<string, { roomsCount: number; bedsCount: number; occupiedBeds: number }> = {
      SMALL: { roomsCount: 0, bedsCount: 0, occupiedBeds: 0 },
      STANDARD: { roomsCount: 0, bedsCount: 0, occupiedBeds: 0 },
      LARGE: { roomsCount: 0, bedsCount: 0, occupiedBeds: 0 },
    };
    const roomTypeLabelMap: Record<string, string> = {
      SMALL: 'Phòng Nhỏ (2-4 giường)',
      STANDARD: 'Phòng Tiêu chuẩn (4-6 giường)',
      LARGE: 'Phòng Đông (8+ giường)',
    };

    buildingsData.forEach(b => {
      b.rooms.forEach(r => {
        const typeKey = r.type || 'STANDARD';
        if (!roomTypeMap[typeKey]) roomTypeMap[typeKey] = { roomsCount: 0, bedsCount: 0, occupiedBeds: 0 };
        roomTypeMap[typeKey].roomsCount++;
        roomTypeMap[typeKey].bedsCount += r.beds.length;
        roomTypeMap[typeKey].occupiedBeds += r.beds.filter(bed => bed.status === 'OCCUPIED').length;
      });
    });

    const roomTypeStats = Object.entries(roomTypeMap).map(([type, stats]) => ({
      type,
      label: roomTypeLabelMap[type] || type,
      ...stats,
      occupancyRate: stats.bedsCount > 0 ? Math.round((stats.occupiedBeds / stats.bedsCount) * 1000) / 10 : 0,
    }));

    // ── 4. Contract & Residency Statistics ──────────────────────────────────
    const contractsData = await prisma.contract.findMany({
      include: {
        student: { select: { fullName: true, studentCode: true, phone: true } },
        bed: { include: { room: { include: { building: { select: { name: true } } } } } },
      },
    });

    const totalContracts = contractsData.length;
    const activeContracts = contractsData.filter(c => c.status === 'ACTIVE').length;
    const expiredContracts = contractsData.filter(c => c.status === 'EXPIRED' || c.status === 'TERMINATED').length;
    const pendingContracts = contractsData.filter(c => c.status === 'PENDING' || c.status === 'AWAITING_PAYMENT').length;

    const durationMap: Record<string, number> = {
      'Dưới 3 tháng (Ngắn hạn)': 0,
      '3 - 6 tháng (Học kỳ)': 0,
      '6 - 10 tháng (Năm học)': 0,
      'Trên 10 tháng (Dài hạn)': 0,
    };

    contractsData.forEach(c => {
      const start = new Date(c.startDate).getTime();
      const end = new Date(c.endDate).getTime();
      const months = (end - start) / (1000 * 60 * 60 * 24 * 30);
      if (months < 3) durationMap['Dưới 3 tháng (Ngắn hạn)']++;
      else if (months <= 6) durationMap['3 - 6 tháng (Học kỳ)']++;
      else if (months <= 10) durationMap['6 - 10 tháng (Năm học)']++;
      else durationMap['Trên 10 tháng (Dài hạn)']++;
    });

    const contractDurationStats = Object.entries(durationMap).map(([label, count]) => ({
      label,
      count,
      percentage: totalContracts > 0 ? Math.round((count / totalContracts) * 1000) / 10 : 0,
    }));

    const nowTime = new Date().getTime();
    const expiringList = contractsData
      .filter(c => c.status === 'ACTIVE')
      .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())
      .slice(0, 10)
      .map(c => {
        const end = new Date(c.endDate).getTime();
        const diffDays = Math.ceil((end - nowTime) / (1000 * 60 * 60 * 24));
        return {
          id: c.id,
          studentName: c.student?.fullName || 'N/A',
          studentCode: c.student?.studentCode || 'N/A',
          phone: c.student?.phone || 'Chưa cập nhật',
          roomNumber: c.bed?.room?.roomNumber || 'N/A',
          buildingName: c.bed?.room?.building?.name || 'N/A',
          startDate: c.startDate,
          endDate: c.endDate,
          daysRemaining: diffDays,
          status: c.status,
          monthlyFee: c.monthlyFee || c.price || 0,
        };
      });

    const expiringSoonCount = expiringList.filter(c => c.daysRemaining >= 0 && c.daysRemaining <= 30).length;

    const contractStats = {
      totalContracts,
      activeContracts,
      expiredContracts,
      pendingContracts,
      expiringSoonCount,
      contractDurationStats,
      expiringList,
    };

    return {
      totalRevenue,
      paidRevenue,
      unpaidRevenue,
      totalInvoices,
      overdueInvoices,
      revenueGrowthPercent,
      monthlyRevenue,
      yearlyRevenue,
      revenueByStatus,
      revenueByRoom,
      revenueBreakdown,
      studentStats,
      buildingStats,
      roomTypeStats,
      contractStats,
    };
  }

  // Get raw history data for export
  async getInvoiceHistoryData(filters: { roomId?: string; billingMonth?: number; billingYear?: number }) {
    const where: any = {};
    if (filters.roomId) where.roomId = filters.roomId;
    if (filters.billingMonth) where.billingMonth = filters.billingMonth;
    if (filters.billingYear) where.billingYear = filters.billingYear;

    return prisma.invoice.findMany({
      where,
      include: {
        room: { select: { roomNumber: true } },
        contract: {
          include: {
            student: { include: { user: { select: { fullName: true, studentId: true } } } },
          },
        },
      },
      orderBy: [{ billingYear: 'desc' }, { billingMonth: 'desc' }],
    });
  }
}
