# Quick Start Guide - Mock API Org Structure

## 🚀 Installation

**✨ No installation needed!** The mock API uses a simple in-memory JavaScript implementation with zero external dependencies.

## ✅ What's Been Implemented

### ✨ Complete Features

- ✅ Simple in-memory Mock API (no dependencies!)
- ✅ GET /departments, /users, /org-structure
- ✅ POST /departments, /users
- ✅ DELETE /departments/:id
- ✅ Dynamic department hierarchy rendering
- ✅ Dynamic dropdowns (no hard-coded values)
- ✅ User count badges on each node
- ✅ Live updates after save
- ✅ Add Department modal with validation
- ✅ Add User modal with unassigned user filtering
- ✅ Success/error notifications
- ✅ Demo mode toggle

## 📁 New Files Created

```
src/
├── services/
│   ├── mockApi.ts                     ✨ NEW - Mock API endpoints
│   └── mockOrgStructureService.ts     ✨ NEW - Service layer
├── components/OrgStructure/
│   ├── AddDepartmentModal.tsx         ♻️ UPDATED
│   ├── AddUserModal.tsx               ♻️ UPDATED
│   └── OrgStructurePage.tsx           ♻️ UPDATED
├── MOCK_API_SETUP_INSTRUCTIONS.md     📚 NEW - Full documentation
└── QUICK_START_GUIDE.md               📚 NEW - This file
```

## 🎮 How to Use

### 1. Start the App
```bash
npm start
```

### 2. Navigate to Org Structure Page
The demo mode is **ON by default**.

### 3. Test Adding a Department

1. Click **"Add Department"** button
2. Fill in the form:
   - **Name:** "DevOps Team"
   - **Description:** "DevOps Engineering"
   - **Parent Department:** Select "Technology"
   - **Department Head:** Select "Ashadhini"
3. Click **"Save"**
4. ✨ Watch the org chart update automatically!

### 4. Test Adding a User

1. Click **"Add User"** button
2. Fill in the form:
   - **Department:** "Development"
   - **Reporting to:** "Santhosh Kumar"
   - **Select user:** "Yuvaraj"
3. Click **"Add to Organization"**
4. ✨ User appears under Santhosh Kumar!

### 5. Toggle Demo Mode

Click the **"Demo Mode ON"** button to:
- Reset mock data
- Switch between demo and real API

## 🎯 Key Differences from Old Implementation

### Before (Hard-coded)
```typescript
// ❌ Hard-coded departments
const departments = [
  { id: 1, name: 'Engineering' },
  { id: 2, name: 'Marketing' },
];

// ❌ No dynamic updates
// ❌ No department hierarchy
// ❌ No user count badges
```

### After (Dynamic with Mock API)
```typescript
// ✅ Dynamic from API
const departments = await fetchDepartmentsFromMock();

// ✅ Auto-updates after changes
// ✅ Full department hierarchy
// ✅ User count badges
// ✅ Unassigned user filtering
```

## 📊 Initial Mock Data

### Departments (8)
- Executive → Operations → Technology → (4 sub-departments)

### Users (10)
- 8 assigned (department heads)
- 2 unassigned (Ashadhini, Yuvaraj)

## 🔧 Architecture

```
┌─────────────────────────┐
│   OrgStructurePage      │  ← React Component
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│ mockOrgStructureService │  ← Service Layer
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│      mockApi.ts         │  ← Simple Mock API Functions
│   (Promise-based)       │     getDepartments()
│                         │     createDepartment()
│                         │     etc.
└───────────┬─────────────┘
            │
┌───────────▼─────────────┐
│   In-Memory Store       │  ← JavaScript Arrays
│   (mockDepartments[])   │
│   (mockUsers[])         │
└─────────────────────────┘
```

## 🎨 UI Features

### Org Tree
- Hierarchical department structure
- Department labels for heads
- User count badges
- Clean, modern design

### Add Department Modal
- Department name (required)
- Description (optional)
- Parent department (dropdown)
- Department head (dropdown with all users)

### Add User Modal
- Department (dropdown)
- Reporting to (dropdown with assigned users)
- Select user (dropdown with **unassigned users only**)

## 🐛 Common Issues

### Issue: Dropdowns are empty
**Solution:** Ensure demo mode is ON (green button)

### Issue: No unassigned users
**Solution:** This is correct! All users have been assigned. Reset demo mode to start fresh.

### Issue: Changes don't persist after refresh
**Expected:** Mock data is in-memory only. Use real API for persistence.

## 📝 Next Steps

1. ✅ No installation needed - everything is ready!
2. ✅ Test the functionality
3. ✅ When ready for production, set `isDemoMode = false`
4. ✅ Connect to your real backend API

## 🎉 That's It!

You now have a fully functional org structure with:

- ✅ Mock API backend
- ✅ Dynamic data loading
- ✅ Department hierarchy
- ✅ User management
- ✅ Live updates
- ✅ No hard-coded values

---

**Full Documentation:** See `MOCK_API_SETUP_INSTRUCTIONS.md` for detailed technical documentation.
