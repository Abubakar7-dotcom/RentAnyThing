import { describe, it, expect } from 'vitest';
import {
  NotificationType,
  getNotificationIcon,
  getNotificationColor,
} from '../notificationService';

describe('Notification Service', () => {
  describe('getNotificationIcon', () => {
    it('should return correct icon for RENTAL_REQUEST', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_REQUEST)).toBe('📋');
    });

    it('should return correct icon for RENTAL_APPROVED', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_APPROVED)).toBe('✅');
    });

    it('should return correct icon for RENTAL_REJECTED', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_REJECTED)).toBe('❌');
    });

    it('should return correct icon for RENTAL_CANCELLED', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_CANCELLED)).toBe('🚫');
    });

    it('should return correct icon for RENTAL_COMPLETED', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_COMPLETED)).toBe('🎉');
    });

    it('should return correct icon for PAYMENT_RECEIVED', () => {
      expect(getNotificationIcon(NotificationType.PAYMENT_RECEIVED)).toBe('💰');
    });

    it('should return correct icon for DEPOSIT_REFUNDED', () => {
      expect(getNotificationIcon(NotificationType.DEPOSIT_REFUNDED)).toBe('💵');
    });

    it('should return correct icon for DEPOSIT_FORFEITED', () => {
      expect(getNotificationIcon(NotificationType.DEPOSIT_FORFEITED)).toBe('⚠️');
    });

    it('should return correct icon for QUESTION_ASKED', () => {
      expect(getNotificationIcon(NotificationType.QUESTION_ASKED)).toBe('❓');
    });

    it('should return correct icon for QUESTION_ANSWERED', () => {
      expect(getNotificationIcon(NotificationType.QUESTION_ANSWERED)).toBe('💬');
    });

    it('should return correct icon for REVIEW_SUBMITTED', () => {
      expect(getNotificationIcon(NotificationType.REVIEW_SUBMITTED)).toBe('⭐');
    });

    it('should return correct icon for RENTAL_STARTING_SOON', () => {
      expect(getNotificationIcon(NotificationType.RENTAL_STARTING_SOON)).toBe('⏰');
    });

    it('should return default icon for unknown type', () => {
      expect(getNotificationIcon('UNKNOWN_TYPE')).toBe('📬');
    });
  });

  describe('getNotificationColor', () => {
    it('should return correct color for RENTAL_REQUEST', () => {
      expect(getNotificationColor(NotificationType.RENTAL_REQUEST)).toBe(
        'bg-blue-50 border-blue-200'
      );
    });

    it('should return correct color for RENTAL_APPROVED', () => {
      expect(getNotificationColor(NotificationType.RENTAL_APPROVED)).toBe(
        'bg-green-50 border-green-200'
      );
    });

    it('should return correct color for RENTAL_REJECTED', () => {
      expect(getNotificationColor(NotificationType.RENTAL_REJECTED)).toBe(
        'bg-red-50 border-red-200'
      );
    });

    it('should return correct color for RENTAL_CANCELLED', () => {
      expect(getNotificationColor(NotificationType.RENTAL_CANCELLED)).toBe(
        'bg-yellow-50 border-yellow-200'
      );
    });

    it('should return correct color for RENTAL_COMPLETED', () => {
      expect(getNotificationColor(NotificationType.RENTAL_COMPLETED)).toBe(
        'bg-green-50 border-green-200'
      );
    });

    it('should return correct color for PAYMENT_RECEIVED', () => {
      expect(getNotificationColor(NotificationType.PAYMENT_RECEIVED)).toBe(
        'bg-green-50 border-green-200'
      );
    });

    it('should return correct color for DEPOSIT_REFUNDED', () => {
      expect(getNotificationColor(NotificationType.DEPOSIT_REFUNDED)).toBe(
        'bg-green-50 border-green-200'
      );
    });

    it('should return correct color for DEPOSIT_FORFEITED', () => {
      expect(getNotificationColor(NotificationType.DEPOSIT_FORFEITED)).toBe(
        'bg-red-50 border-red-200'
      );
    });

    it('should return correct color for QUESTION_ASKED', () => {
      expect(getNotificationColor(NotificationType.QUESTION_ASKED)).toBe(
        'bg-blue-50 border-blue-200'
      );
    });

    it('should return correct color for QUESTION_ANSWERED', () => {
      expect(getNotificationColor(NotificationType.QUESTION_ANSWERED)).toBe(
        'bg-blue-50 border-blue-200'
      );
    });

    it('should return correct color for REVIEW_SUBMITTED', () => {
      expect(getNotificationColor(NotificationType.REVIEW_SUBMITTED)).toBe(
        'bg-purple-50 border-purple-200'
      );
    });

    it('should return correct color for RENTAL_STARTING_SOON', () => {
      expect(getNotificationColor(NotificationType.RENTAL_STARTING_SOON)).toBe(
        'bg-orange-50 border-orange-200'
      );
    });

    it('should return default color for unknown type', () => {
      expect(getNotificationColor('UNKNOWN_TYPE')).toBe('bg-gray-50 border-gray-200');
    });
  });

  describe('NotificationType enum', () => {
    it('should have all required notification types', () => {
      expect(NotificationType.RENTAL_REQUEST).toBe('RENTAL_REQUEST');
      expect(NotificationType.RENTAL_APPROVED).toBe('RENTAL_APPROVED');
      expect(NotificationType.RENTAL_REJECTED).toBe('RENTAL_REJECTED');
      expect(NotificationType.RENTAL_CANCELLED).toBe('RENTAL_CANCELLED');
      expect(NotificationType.RENTAL_COMPLETED).toBe('RENTAL_COMPLETED');
      expect(NotificationType.PAYMENT_RECEIVED).toBe('PAYMENT_RECEIVED');
      expect(NotificationType.DEPOSIT_REFUNDED).toBe('DEPOSIT_REFUNDED');
      expect(NotificationType.DEPOSIT_FORFEITED).toBe('DEPOSIT_FORFEITED');
      expect(NotificationType.QUESTION_ASKED).toBe('QUESTION_ASKED');
      expect(NotificationType.QUESTION_ANSWERED).toBe('QUESTION_ANSWERED');
      expect(NotificationType.REVIEW_SUBMITTED).toBe('REVIEW_SUBMITTED');
      expect(NotificationType.RENTAL_STARTING_SOON).toBe('RENTAL_STARTING_SOON');
    });
  });
});
