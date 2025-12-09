# Notification System - Usage Guide

## ✅ Implementation Complete

The notification system is now fully integrated into your dashboard header. Here's what was created:

## Files Created

1. **`src/types/notification.ts`** - TypeScript types for notifications
2. **`src/services/notificationService.ts`** - Mock API service (replace with real API later)
3. **`src/store/useNotificationStore.ts`** - Zustand store for state management
4. **`src/components/Common/NotificationDropdown.tsx`** - Dropdown UI component
5. **`src/components/Layout/Header.tsx`** - Updated with notification integration

## How It Works

### 1. **Viewing Notifications**
- Click the bell icon in the header (top right)
- A dropdown panel opens showing all notifications
- Unread notifications have a blue left border and gray background
- Badge count shows unread notifications

### 2. **Notification Features**
- ✅ Dark blue header with "Notifications" title
- ✅ Icons for different notification types
- ✅ Relative timestamps ("Just now", "12 hour ago", "Today, 11:00 AM", etc.)
- ✅ Click notification to mark as read
- ✅ "Mark all as read" button at bottom
- ✅ Dynamic badge count updates

### 3. **Notification Types Supported**
- `user_added` - When user is added to department
- `leave_request` - New leave requests
- `attendance` - Attendance alerts
- `project_update` - Project deadline changes
- `report` - Report submissions
- `payslip` - Payslip distributions
- `asset_request` - Asset request approvals

## How to Trigger Notifications

### Example: When User Added to Department

```typescript
import { useNotificationStore } from '../store/useNotificationStore';

// In your component
const { addNotification } = useNotificationStore();

// After successfully adding user to department
await addNotification({
  type: 'user_added',
  title: 'User Added',
  description: `${userName} added to the ${departmentName} department`,
  timestamp: new Date().toISOString(),
  metadata: {
    userId: user.id,
    departmentId: department.id,
  },
});
```

### Example: When Leave Request Created

```typescript
await addNotification({
  type: 'leave_request',
  title: 'Leave Request',
  description: `New leave request received from ${employeeName} (${role})`,
  timestamp: new Date().toISOString(),
  metadata: {
    userId: employee.id,
    leaveRequestId: request.id,
  },
});
```

### Example: When Project Deadline Updated

```typescript
await addNotification({
  type: 'project_update',
  title: 'Project Update',
  description: `${projectName} deadline has been updated`,
  timestamp: new Date().toISOString(),
  metadata: {
    projectId: project.id,
  },
});
```

## Integration Points

### 1. **Org Structure Page**
When a user is added to a department:
```typescript
// In AddUserModal.tsx or OrgStructurePage.tsx
import { useNotificationStore } from '../../store/useNotificationStore';

const { addNotification } = useNotificationStore();

// After successful user assignment
await addNotification({
  type: 'user_added',
  title: 'User Added',
  description: `${user.name} added to the ${department.name} department`,
  timestamp: new Date().toISOString(),
});
```

### 2. **Leave Management**
When a leave request is created:
```typescript
await addNotification({
  type: 'leave_request',
  title: 'Leave Request',
  description: `New leave request received from ${employee.name} (${employee.role})`,
  timestamp: new Date().toISOString(),
});
```

### 3. **Attendance System**
When late attendance is recorded:
```typescript
await addNotification({
  type: 'attendance',
  title: 'Attendance Alert',
  description: `${count} late attendance entries recorded this week`,
  timestamp: new Date().toISOString(),
});
```

## Replacing Mock API with Real API

When ready to connect to your backend:

1. **Update `src/services/notificationService.ts`**:
   ```typescript
   import { apiService } from './apiService';
   import { API_ENDPOINTS } from './apiEndpoints';

   export const notificationService = {
     async getNotifications(): Promise<Notification[]> {
       const response = await apiService.get<Notification[]>(
         API_ENDPOINTS.NOTIFICATIONS.GET_ALL
       );
       return response.data || [];
     },

     async markAsRead(id: string): Promise<boolean> {
       await apiService.post(API_ENDPOINTS.NOTIFICATIONS.MARK_READ, { id });
       return true;
     },

     async markAllAsRead(): Promise<boolean> {
       await apiService.post(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
       return true;
     },
   };
   ```

2. **Add API endpoints** to your `apiEndpoints.ts`:
   ```typescript
   NOTIFICATIONS: {
     GET_ALL: '/notifications',
     MARK_READ: '/notifications/read',
     MARK_ALL_READ: '/notifications/read-all',
   }
   ```

## Customization

### Change Notification Icons
Edit `getNotificationIcon()` function in `NotificationDropdown.tsx`

### Change Timestamp Format
Edit `formatTimestamp()` function in `NotificationDropdown.tsx`

### Change Colors
- Header background: `bgcolor: '#1E1B4B'` in NotificationDropdown
- Unread indicator: `borderLeft: '3px solid #2563EB'`

## Testing

1. Open the dashboard
2. Click the bell icon in the header
3. You should see 7 sample notifications (3 unread, 4 read)
4. Click a notification to mark it as read
5. Click "Mark all as read" to mark all as read
6. Badge count should update dynamically

## Next Steps (Optional Enhancements)

1. **Real-time Updates**: Add WebSocket support for live notifications
2. **Auto-refresh**: Poll for new notifications every 30 seconds
3. **Notification Sounds**: Play sound for new notifications
4. **Notification Filters**: Filter by type (leave, attendance, etc.)
5. **Pagination**: Load more notifications on scroll
6. **Notification Actions**: Click to navigate to related page (e.g., leave request → leave page)

