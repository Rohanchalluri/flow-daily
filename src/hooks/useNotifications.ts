import { useCallback } from 'react';
import { Task } from '@/components/TaskManager';

export const useNotifications = () => {
  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }, []);

  const scheduleNotification = useCallback((task: Task, dueDate: Date) => {
    if (Notification.permission !== 'granted') {
      return;
    }

    const now = new Date();
    const timeUntilDue = dueDate.getTime() - now.getTime();

    if (timeUntilDue > 0) {
      setTimeout(() => {
        new Notification(`Task Due: ${task.title}`, {
          body: `Your task "${task.title}" is due now!`,
          icon: '/favicon.ico',
          tag: task.id,
        });
      }, timeUntilDue);
    }
  }, []);

  return {
    requestPermission,
    scheduleNotification,
  };
};