import { Box, Paper, Snackbar, Alert } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import { useAnnouncementStore } from '../../../store/useAnnouncementStore';
import { Announcement } from '../../../types/announcement';
import AddAnnouncementModal from '../Components/AddAnnouncementModal';
import AnnouncementHeader from '../Components/AnnouncementHeader';
import AnnouncementList from '../Components/AnnouncementList';
import EditAnnouncementModal from '../Components/EditAnnouncementModal';
import ViewAnnouncementModal from '../Components/ViewAnnouncementModal';

const AnnouncementPage: React.FC = React.memo(() => {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);
  const [selectedAnnouncementForEdit, setSelectedAnnouncementForEdit] =
    useState<Announcement | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    announcements,
    fetchAnnouncements,
    addAnnouncement,
    updateAnnouncement,
  } = useAnnouncementStore();

  useEffect(() => {
    fetchAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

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
    setSelectedAnnouncementId(announcement.id);
    setShowViewModal(true);
  }, []);

  const handleEditAnnouncement = useCallback((announcement: Announcement) => {
    setSelectedAnnouncementForEdit(announcement);
    setShowEditModal(true);
  }, []);

  const handleAnnouncementDeleted = useCallback(
    async (announcementId: string) => {
      // Refresh the list after deletion
      await fetchAnnouncements();
    },
    [fetchAnnouncements]
  );

  const handleSaveAnnouncement = useCallback(
    async (data: {
      title: string;
      description: string;
      scheduledDate: string;
      announcementType: string;
      employeeIds?: string[];
      departmentIds?: string[];
      attachments?: {
        documentUrl: string;
        fileName?: string;
        fileSize?: number;
        fileType?: string;
        metaData?: object;
      }[];
    }): Promise<{ success: boolean; message?: string }> => {
      // Prepare target IDs based on type
      let targetIds: string[] = [];
      if (
        data.announcementType === 'employee' &&
        data.employeeIds &&
        data.employeeIds.length > 0
      ) {
        targetIds = data.employeeIds;
      } else if (
        data.announcementType === 'department' &&
        data.departmentIds &&
        data.departmentIds.length > 0
      ) {
        targetIds = data.departmentIds;
      }

      // Create new announcement using the API
      const result = await addAnnouncement({
        title: data.title,
        description: data.description,
        scheduledDate: data.scheduledDate,
        targetType: data.announcementType as 'all' | 'department' | 'employee',
        targetIds: targetIds.length > 0 ? targetIds : undefined,
        attachments: data.attachments,
      });

      // Show success message if creation was successful
      if (result.success) {
        setSuccessMessage(
          result.message || 'Announcement created successfully!'
        );
        // Explicitly refresh the list to ensure new data is displayed
        await fetchAnnouncements();
      }

      // Return result so modal can handle it
      return result;
    },
    [addAnnouncement, fetchAnnouncements]
  );

  const handleUpdateAnnouncement = useCallback(
    async (
      id: string,
      data: {
        title: string;
        description: string;
        scheduledDate: string;
        announcementType: string;
        employeeIds?: string[];
        departmentIds?: string[];
        attachments?: {
          documentUrl: string;
          fileName?: string;
          fileSize?: number;
          fileType?: string;
          metaData?: object;
        }[];
      }
    ): Promise<{ success: boolean; message?: string }> => {
      // Prepare target IDs based on type
      let targetIds: string[] = [];
      if (
        data.announcementType === 'employee' &&
        data.employeeIds &&
        data.employeeIds.length > 0
      ) {
        targetIds = data.employeeIds;
      } else if (
        data.announcementType === 'department' &&
        data.departmentIds &&
        data.departmentIds.length > 0
      ) {
        targetIds = data.departmentIds;
      }

      // Update announcement using the API
      const result = await updateAnnouncement(id, {
        title: data.title,
        description: data.description,
        scheduledDate: data.scheduledDate,
        targetType: data.announcementType as 'all' | 'department' | 'employee',
        targetIds: targetIds.length > 0 ? targetIds : undefined,
        attachments: data.attachments,
      });

      // Show success message if update was successful
      if (result.success) {
        setSuccessMessage(
          result.message || 'Announcement updated successfully!'
        );
        // Explicitly refresh the list to ensure updated data is displayed
        await fetchAnnouncements();
      }

      // Return result so modal can handle it
      return result;
    },
    [updateAnnouncement, fetchAnnouncements]
  );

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
            onEdit={handleEditAnnouncement}
            onAnnouncementDeleted={handleAnnouncementDeleted}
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
          setSelectedAnnouncementId(null);
        }}
        announcementId={selectedAnnouncementId}
      />

      <EditAnnouncementModal
        open={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedAnnouncementForEdit(null);
        }}
        announcement={selectedAnnouncementForEdit}
        onSave={async data => {
          if (!selectedAnnouncementForEdit)
            return { success: false, message: 'No announcement selected' };
          const result = await handleUpdateAnnouncement(
            selectedAnnouncementForEdit.id,
            data
          );
          if (result.success) {
            setShowEditModal(false);
            setSelectedAnnouncementForEdit(null);
          }
          return result;
        }}
      />

      {/* Success notification */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSuccessMessage(null)}
          severity='success'
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
});

AnnouncementPage.displayName = 'AnnouncementPage';

export default AnnouncementPage;
