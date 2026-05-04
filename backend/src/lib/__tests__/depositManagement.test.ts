import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  calculateRefundAmount,
} from '../depositManagement';

describe('Deposit Management', () => {
  describe('calculateRefundAmount', () => {
    const rentalCost = 100;
    const depositAmount = 50;

    it('should return full refund when cancelled before start date', () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 5); // 5 days from now
      const cancelledAt = new Date(); // Today

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund).toBe(rentalCost);
      expect(result.depositRefund).toBe(depositAmount);
      expect(result.totalRefund).toBe(rentalCost + depositAmount);
      expect(result.reason).toContain('before rental start date');
    });

    it('should return deposit-only refund when cancelled after start date', () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 5); // 5 days ago
      const cancelledAt = new Date(); // Today

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund).toBe(0);
      expect(result.depositRefund).toBe(depositAmount);
      expect(result.totalRefund).toBe(depositAmount);
      expect(result.reason).toContain('after rental start date');
    });

    it('should handle edge case: cancellation on start date', () => {
      const startDate = new Date();
      const cancelledAt = new Date(startDate.getTime()); // Same time

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      // On start date should be treated as after start date
      expect(result.rentalRefund).toBe(0);
      expect(result.depositRefund).toBe(depositAmount);
    });

    it('should handle decimal amounts correctly', () => {
      const rentalCost = 99.99;
      const depositAmount = 49.50;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 3);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.totalRefund).toBe(rentalCost + depositAmount);
      expect(result.totalRefund).toBeCloseTo(149.49, 2);
    });

    it('should handle zero deposit amount', () => {
      const rentalCost = 100;
      const depositAmount = 0;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 2);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.depositRefund).toBe(0);
      expect(result.totalRefund).toBe(rentalCost);
    });

    it('should handle zero rental cost', () => {
      const rentalCost = 0;
      const depositAmount = 50;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 2);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund).toBe(0);
      expect(result.depositRefund).toBe(depositAmount);
      expect(result.totalRefund).toBe(depositAmount);
    });

    it('should use current date as default cancellation time', () => {
      const rentalCost = 100;
      const depositAmount = 50;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 5);

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate);

      // Should use current date, which is before start date
      expect(result.rentalRefund).toBe(rentalCost);
      expect(result.depositRefund).toBe(depositAmount);
    });

    it('should handle large amounts correctly', () => {
      const rentalCost = 10000;
      const depositAmount = 5000;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 10);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund).toBe(0);
      expect(result.depositRefund).toBe(depositAmount);
      expect(result.totalRefund).toBe(depositAmount);
    });
  });

  describe('Deposit Lifecycle Scenarios', () => {
    it('should correctly identify early cancellation scenario', () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 7);
      const cancelledAt = new Date();

      const isBeforeStart = cancelledAt < startDate;
      expect(isBeforeStart).toBe(true);
    });

    it('should correctly identify late cancellation scenario', () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 3);
      const cancelledAt = new Date();

      const isBeforeStart = cancelledAt < startDate;
      expect(isBeforeStart).toBe(false);
    });

    it('should handle rental completion scenario', () => {
      const rentalCost = 200;
      const depositAmount = 100;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 10);
      const endDate = new Date();
      endDate.setDate(endDate.getDate() - 1);

      // Rental is completed, deposit should be fully refunded
      const result = calculateRefundAmount(rentalCost, depositAmount, startDate);

      expect(result.depositRefund).toBe(depositAmount);
      expect(result.rentalRefund).toBe(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle very small amounts', () => {
      const rentalCost = 0.01;
      const depositAmount = 0.01;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 1);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.totalRefund).toBeCloseTo(0.02, 2);
    });

    it('should handle dates at midnight boundaries', () => {
      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      startDate.setDate(startDate.getDate() + 1);

      const cancelledAt = new Date();
      cancelledAt.setHours(23, 59, 59, 999);

      const result = calculateRefundAmount(100, 50, startDate, cancelledAt);

      // Cancelled before start date (even at 23:59:59)
      expect(result.rentalRefund).toBe(100);
      expect(result.depositRefund).toBe(50);
    });

    it('should handle same-day rental (start and end on same day)', () => {
      const startDate = new Date();
      const cancelledAt = new Date(startDate.getTime() + 1000); // 1 second after start

      const result = calculateRefundAmount(100, 50, startDate, cancelledAt);

      // Cancelled after start date
      expect(result.rentalRefund).toBe(0);
      expect(result.depositRefund).toBe(50);
    });
  });

  describe('Refund Calculation Accuracy', () => {
    it('should maintain precision with multiple decimal places', () => {
      const rentalCost = 123.45;
      const depositAmount = 67.89;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 5);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.totalRefund).toBeCloseTo(191.34, 2);
    });

    it('should correctly sum refunds for early cancellation', () => {
      const rentalCost = 150;
      const depositAmount = 75;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() + 10);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund + result.depositRefund).toBe(result.totalRefund);
      expect(result.totalRefund).toBe(225);
    });

    it('should correctly sum refunds for late cancellation', () => {
      const rentalCost = 150;
      const depositAmount = 75;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 5);
      const cancelledAt = new Date();

      const result = calculateRefundAmount(rentalCost, depositAmount, startDate, cancelledAt);

      expect(result.rentalRefund + result.depositRefund).toBe(result.totalRefund);
      expect(result.totalRefund).toBe(75);
    });
  });
});
