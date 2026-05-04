import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { AvailabilityRange } from '../types/rental';

/**
 * AvailabilityCalendar component props
 */
interface AvailabilityCalendarProps {
  unavailableDates: AvailabilityRange[];
  onDateRangeSelect: (startDate: Date, endDate: Date) => void;
  dailyPrice: number;
  depositAmount: number;
}

/**
 * AvailabilityCalendar component
 * Displays a calendar with unavailable dates and allows date range selection
 */
export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  unavailableDates,
  onDateRangeSelect,
  dailyPrice,
  depositAmount,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const isDateUnavailable = (date: Date): boolean => {
    return unavailableDates.some((range) => {
      const rangeStart = new Date(range.startDate);
      const rangeEnd = new Date(range.endDate);
      return date >= rangeStart && date < rangeEnd;
    });
  };

  const isDateInRange = (date: Date): boolean => {
    if (!startDate || !endDate) return false;
    return date >= startDate && date <= endDate;
  };

  const handleDateClick = (date: Date) => {
    if (isDateUnavailable(date)) return;

    if (!startDate) {
      setStartDate(date);
      setEndDate(null);
    } else if (!endDate) {
      if (date < startDate) {
        setStartDate(date);
        setEndDate(startDate);
      } else {
        setEndDate(date);
      }
    } else {
      setStartDate(date);
      setEndDate(null);
    }
  };

  const handleConfirm = () => {
    if (startDate && endDate) {
      onDateRangeSelect(startDate, endDate);
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const calculateCost = (): { days: number; rentalCost: number; totalCost: number } => {
    if (!startDate || !endDate) {
      return { days: 0, rentalCost: 0, totalCost: 0 };
    }

    const days = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const rentalCost = days * dailyPrice;
    const totalCost = rentalCost + depositAmount;

    return { days, rentalCost, totalCost };
  };

  const cost = calculateCost();

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Dates</h3>

      {/* Calendar */}
      <div className="mb-6">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() =>
              setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
            }
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <h4 className="text-base font-semibold text-gray-900">{monthName}</h4>
          <button
            onClick={() =>
              setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
            }
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-gray-600">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {days.map((day) => {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const isUnavailable = isDateUnavailable(date);
            const isInRange = isDateInRange(date);
            const isStart = startDate && date.toDateString() === startDate.toDateString();
            const isEnd = endDate && date.toDateString() === endDate.toDateString();
            const isPast = date < new Date();

            return (
              <button
                key={day}
                onClick={() => handleDateClick(date)}
                disabled={isUnavailable || isPast}
                className={`aspect-square rounded-lg text-sm font-medium transition-colors ${
                  isUnavailable || isPast
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : isStart || isEnd
                    ? 'bg-blue-600 text-white'
                    : isInRange
                    ? 'bg-blue-100 text-blue-900'
                    : 'bg-gray-50 text-gray-900 hover:bg-gray-100'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Dates */}
      {startDate && endDate && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Check-in:</strong> {startDate.toLocaleDateString()}
          </p>
          <p className="text-sm text-gray-600 mb-4">
            <strong>Check-out:</strong> {endDate.toLocaleDateString()}
          </p>

          {/* Cost Breakdown */}
          <div className="space-y-2 border-t border-blue-200 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">{cost.days} nights × ${dailyPrice.toFixed(2)}</span>
              <span className="font-medium text-gray-900">${cost.rentalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Security Deposit</span>
              <span className="font-medium text-gray-900">${depositAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold border-t border-blue-200 pt-2 mt-2">
              <span>Total</span>
              <span className="text-blue-600">${cost.totalCost.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <Button
        variant="primary"
        className="w-full"
        disabled={!startDate || !endDate}
        onClick={handleConfirm}
      >
        {startDate && endDate ? 'Confirm Dates' : 'Select Dates'}
      </Button>

      {/* Legend */}
      <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-600 rounded"></div>
          <span className="text-gray-600">Selected dates</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 rounded"></div>
          <span className="text-gray-600">Unavailable</span>
        </div>
      </div>
    </div>
  );
};
