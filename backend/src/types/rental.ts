/**
 * Rental status enum
 */
export enum RentalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
}

/**
 * Payment status enum
 */
export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

/**
 * Deposit status enum
 */
export enum DepositStatus {
  HELD = 'HELD',
  RELEASED = 'RELEASED',
  FORFEITED = 'FORFEITED',
}

/**
 * Rental structure
 */
export interface Rental {
  id: string;
  listingId: string;
  renterId: string;
  ownerId: string;
  startDate: Date;
  endDate: Date;
  totalCost: number;
  depositAmount: number;
  status: RentalStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Payment structure
 */
export interface Payment {
  id: string;
  rentalId: string;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Deposit transaction structure
 */
export interface DepositTransaction {
  id: string;
  rentalId: string;
  amount: number;
  status: DepositStatus;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create rental DTO
 */
export interface CreateRentalDTO {
  listingId: string;
  startDate: Date;
  endDate: Date;
}

/**
 * Rental filters
 */
export interface RentalFilters {
  status?: RentalStatus;
  page?: number;
  limit?: number;
}

/**
 * Availability range
 */
export interface AvailabilityRange {
  startDate: Date;
  endDate: Date;
}
