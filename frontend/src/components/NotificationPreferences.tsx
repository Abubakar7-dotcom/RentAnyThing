import React, { useState } from 'react';
import { Bell, Mail } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';

interface NotificationPreferencesProps {
  onSave?: (preferences: NotificationPreferencesData) => void;
  isLoading?: boolean;
}

export interface NotificationPreferencesData {
  inAppNotifications: boolean;
  emailNotifications: boolean;
  rentalNotifications: boolean;
  paymentNotifications: boolean;
  depositNotifications: boolean;
  questionNotifications: boolean;
  reviewNotifications: boolean;
}

/**
 * Notification preferences component
 * Allows users to configure notification settings
 */
export function NotificationPreferences({
  onSave,
  isLoading = false,
}: NotificationPreferencesProps) {
  const [preferences, setPreferences] = useState<NotificationPreferencesData>({
    inAppNotifications: true,
    emailNotifications: false,
    rentalNotifications: true,
    paymentNotifications: true,
    depositNotifications: true,
    questionNotifications: true,
    reviewNotifications: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleToggle = (key: keyof NotificationPreferencesData) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      onSave?.(preferences);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notification Preferences</h2>
        <p className="text-gray-600 mt-1">
          Manage how and when you receive notifications
        </p>
      </div>

      {/* General Settings */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Bell size={20} />
          General Settings
        </h3>

        <div className="space-y-4">
          {/* In-App Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">In-App Notifications</p>
              <p className="text-sm text-gray-600">
                Receive notifications within the app
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.inAppNotifications}
                onChange={() => handleToggle('inAppNotifications')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
            </label>
          </div>

          {/* Email Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900 flex items-center gap-2">
                <Mail size={16} />
                Email Notifications
              </p>
              <p className="text-sm text-gray-600">
                Receive important updates via email
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.emailNotifications}
                onChange={() => handleToggle('emailNotifications')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
            </label>
          </div>
        </div>
      </Card>

      {/* Notification Types */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Notification Types
        </h3>

        <div className="space-y-3">
          {/* Rental Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Rental Notifications</p>
              <p className="text-sm text-gray-600">
                Rental requests, approvals, and updates
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.rentalNotifications}
                onChange={() => handleToggle('rentalNotifications')}
                disabled={!preferences.inAppNotifications && !preferences.emailNotifications}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50" />
            </label>
          </div>

          {/* Payment Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Payment Notifications</p>
              <p className="text-sm text-gray-600">
                Payment confirmations and receipts
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.paymentNotifications}
                onChange={() => handleToggle('paymentNotifications')}
                disabled={!preferences.inAppNotifications && !preferences.emailNotifications}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50" />
            </label>
          </div>

          {/* Deposit Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Deposit Notifications</p>
              <p className="text-sm text-gray-600">
                Deposit holds, refunds, and forfeitures
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.depositNotifications}
                onChange={() => handleToggle('depositNotifications')}
                disabled={!preferences.inAppNotifications && !preferences.emailNotifications}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50" />
            </label>
          </div>

          {/* Question Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Question Notifications</p>
              <p className="text-sm text-gray-600">
                Questions asked and answered on your listings
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.questionNotifications}
                onChange={() => handleToggle('questionNotifications')}
                disabled={!preferences.inAppNotifications && !preferences.emailNotifications}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50" />
            </label>
          </div>

          {/* Review Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Review Notifications</p>
              <p className="text-sm text-gray-600">
                New reviews on your listings
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.reviewNotifications}
                onChange={() => handleToggle('reviewNotifications')}
                disabled={!preferences.inAppNotifications && !preferences.emailNotifications}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600 disabled:opacity-50" />
            </label>
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <Button
          variant="secondary"
          onClick={() => setPreferences({
            inAppNotifications: true,
            emailNotifications: false,
            rentalNotifications: true,
            paymentNotifications: true,
            depositNotifications: true,
            questionNotifications: true,
            reviewNotifications: true,
          })}
          disabled={isSaving || isLoading}
        >
          Reset to Defaults
        </Button>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={isSaving || isLoading}
        >
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </div>
  );
}
