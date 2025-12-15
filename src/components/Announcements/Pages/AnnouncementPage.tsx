import { Box, Paper } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import { Announcement } from '../../../types/announcement';
import { useAnnouncementStore } from '../../../store/useAnnouncementStore';
import AnnouncementHeader from '../Components/AnnouncementHeader';
import AnnouncementList from '../Components/AnnouncementList';
import AddAnnouncementModal from '../Components/AddAnnouncementModal';
import ViewAnnouncementModal from '../Components/ViewAnnouncementModal';

const AnnouncementPage: React.FC = React.memo(() => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const { announcements, fetchAnnouncements, addAnnouncement, deleteAnnouncement } = useAnnouncementStore();

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const filteredAnnouncements = useMemo(() => {
    const query = search.trim().toLowerCase();
    return announcements.filter(announcement => {
      if (!query) return true;
      return announcement.announcementName.toLowerCase().includes(query);
    });
  }, [announcements, search]);

  const handleAddAnnouncement = useCallback(() => {
    setShowAddModal(true);
  }, []);

  const handleViewAnnouncement = useCallback((announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setShowViewModal(true);
  }, []);

  const handleDeleteAnnouncement = useCallback(async (announcement: Announcement) => {
    await deleteAnnouncement(announcement.id);
    await fetchAnnouncements();
  }, [deleteAnnouncement, fetchAnnouncements]);

  const handleSaveAnnouncement = useCallback(async (data: {
    title: string;
    description: string;
    scheduledDate: string;
    announcementType: string;
    employeeId?: string;
    files?: File[];
  }) => {
    // Determine assigned value based on type
    let assignedValue = 'All Departments';
    if (data.announcementType === 'employee' && data.employeeId) {
      // In real app, fetch employee name from ID
      assignedValue = 'Selected Employee';
    } else if (data.announcementType === 'department') {
      assignedValue = 'Selected Department';
    }

    // Create new announcement
    await addAnnouncement({
      announcementName: data.title,
      description: data.description,
      createdAt: new Date().toISOString(), // Current date/time - will show as "today"
      assigned: {
        type: data.announcementType === 'employee' ? 'user' : 
              data.announcementType === 'department' ? 'department' : 'all',
        value: assignedValue,
      },
    });

    // Refresh the list
    await fetchAnnouncements();
  }, [addAnnouncement, fetchAnnouncements]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: { xs: 2, md: 3 },
          }}
        >
          <AnnouncementHeader
            search={search}
            onSearchChange={setSearch}
            onAddAnnouncement={handleAddAnnouncement}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: { xs: 1, md: 2 },
            margin: 0,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            overflowX: 'hidden',
          }}
        >
          <AnnouncementList
            announcements={filteredAnnouncements}
            onView={handleViewAnnouncement}
            onDelete={handleDeleteAnnouncement}
          />
        </Box>
      </Paper>

      <AddAnnouncementModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleSaveAnnouncement}
      />

      <ViewAnnouncementModal
        open={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedAnnouncement(null);
        }}
        announcement={selectedAnnouncement}
      />
    </Box>
  );
});

AnnouncementPage.displayName = 'AnnouncementPage';

export default AnnouncementPage;

