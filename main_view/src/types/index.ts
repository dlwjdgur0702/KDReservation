// 공통 타입 정의

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  status: 'ACTIVE' | 'INACTIVE' | 'WITHDRAWN';
}

export interface Performance {
  id: string;
  title: string;
  description: string;
  venue: string;
  imageUrl: string;
  genre: string;
  ageRating: string;
  startDate: string;
  endDate: string;
}

export interface PerformanceSchedule {
  id: string;
  performanceId: string;
  date: string;
  startTime: string;
  endTime: string;
  totalSeats: number;
  availableSeats: number;
}

export interface SeatSection {
  id: string;
  stadiumId: string;
  name: string;      
  floor: string;     
  price: number;     
  status: '정상' | '공사중'; 
  rows: { [rowName: string]: number }; 
}

export interface Seat {
  id: string;
  sectionId: string;
  rowName: string;   
  seatNumber: number; 
  hasViewPhoto: boolean; 
}

export interface Stadium {
  id: string;
  name: string;     
  address: string;   
  capacity: number; 
  openedAt: string;  
  stadiumRole: 'PRIMARY' | 'SECONDARY' | 'FUTURES';
  isManaged: boolean; 
}

export interface Reservation {
  code: string;
  userId: string;
  scheduleId: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';
  totalAmount: number;
  reservedAt: string;
  expiresAt: string;
  seats: Seat[];
}

export interface Payment {
  id: string;
  reservationCode: string;
  paymentKey: string;
  method: string;
  amount: number;
  status: 'PREPARING' | 'PAID' | 'REFUNDED' | 'FAILED' | 'CANCELLED';
  paidAt?: string;
}

export interface Ticket {
  id: string;
  reservationId: string;
  reservationCode: string;
  qrCodeUrl: string;
  performance: Performance;
  schedule: PerformanceSchedule;
  seats: Seat[];
  issuedAt: string;
  isEntered: boolean;
}
