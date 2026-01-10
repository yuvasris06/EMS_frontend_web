import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PersonIcon from '@mui/icons-material/Person';
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Swal from 'sweetalert2';

import {
  getProjectNotes,
  createProjectNote,
  updateProjectNote,
  deleteProjectNote,
  getProjectNote,
  getProjectTasks,
  createProjectTask,
  getProjectTask,
  updateProjectTask,
  deleteProjectTask,
  ProjectNote,
  ProjectTask,
} from '../../../services/projectService';
import { logger } from '../../../utils/logger';

import AddNoteModal from './AddNoteModal';
import AddTaskModal from './AddTaskModal';
import EditNoteModal from './EditNoteModal';
import EditTaskModal from './EditTaskModal';
import ViewNoteModal from './ViewNoteModal';
import ViewTaskModal from './ViewTaskModal';

interface Note {
  id: string;
  date: string;
  title: string;
  description: string;
}

interface Task {
  id: string;
  title: string;
  status: string; // Backend returns actual status name from master_task_status (e.g., "Yet to Start", "On Going")
  assignees: string[]; // Array of assignee names (for compatibility)
  assigneeProfilePic?: string | null; // Single assignee profile picture (since backend has single assignee)
}

interface NotesAndTasksPanelProps {
  projectId: string;
}

const NotesAndTasksPanel: React.FC<NotesAndTasksPanelProps> = ({
  projectId,
}) => {
  const [openTaskModal, setOpenTaskModal] = useState(false);
  const [openNoteModal, setOpenNoteModal] = useState(false);
  const [openEditNoteModal, setOpenEditNoteModal] = useState(false);
  const [openViewNoteModal, setOpenViewNoteModal] = useState(false);
  const [openViewTaskModal, setOpenViewTaskModal] = useState(false);
  const [openEditTaskModal, setOpenEditTaskModal] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);

  // Refs to track if data has been loaded (lazy loading)
  const notesLoadedRef = useRef(false);
  const tasksLoadedRef = useRef(false);
  const isFetchingNotesRef = useRef(false); // Prevent duplicate notes API calls
  const isFetchingTasksRef = useRef(false); // Prevent duplicate tasks API calls
  const previousProjectIdRef = useRef<string | null>(null); // Track previous projectId to detect changes

  // Reset loaded flags when projectId changes and load notes on mount/refresh
  useEffect(() => {
    // Only reset and load if projectId is valid
    if (!projectId) return;

    // Check if projectId actually changed (to prevent duplicate calls in React StrictMode)
    const projectIdChanged = previousProjectIdRef.current !== projectId;

    if (projectIdChanged) {
      // Reset flags only when projectId actually changes
      notesLoadedRef.current = false;
      tasksLoadedRef.current = false;
      isFetchingNotesRef.current = false;
      isFetchingTasksRef.current = false;
      previousProjectIdRef.current = projectId;

      setNotes([]);
      setTasks([]);
      setSelectedNote(null);
      setSelectedTask(null);
      setOpenNoteModal(false);
      setOpenEditNoteModal(false);
      setOpenViewNoteModal(false);
      setOpenViewTaskModal(false);
      setOpenEditTaskModal(false);

      // Load notes and tasks automatically when projectId changes
      logger.log(
        '[NotesAndTasksPanel] ProjectId changed, loading notes and tasks...'
      );
      formatAndSetNotes();
      formatAndSetTasks();
    } else {
      // If projectId hasn't changed, don't make duplicate API calls
      // This prevents React StrictMode from causing duplicate calls
      logger.log(
        '[NotesAndTasksPanel] ProjectId unchanged, skipping duplicate load'
      );
    }

    // Cleanup function for React StrictMode
    return () => {
      // Only reset fetching flags if projectId changed and data weren't loaded yet
      if (previousProjectIdRef.current === projectId) {
        if (!notesLoadedRef.current) {
          isFetchingNotesRef.current = false;
        }
        if (!tasksLoadedRef.current) {
          isFetchingTasksRef.current = false;
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]); // formatAndSetNotes and formatAndSetTasks are useCallbacks that depend on projectId, so they're stable

  // Helper function to format task status for display
  // Backend returns actual names from master_task_status (e.g., "Yet to Start", "On Going")
  // This function normalizes to display format with hyphens for consistency
  const formatTaskStatus = (status: string): string => {
    if (!status) return 'Unknown';

    // Normalize to lowercase and handle spaces/hyphens
    const normalized = status.toLowerCase().trim().replace(/\s+/g, '-');

    // Map database formats to display formats
    const statusMap: Record<string, string> = {
      'yet-to-start': 'Yet-to-start',
      'yet to start': 'Yet-to-start',
      'on-going': 'On-Going',
      'on going': 'On-Going',
      ongoing: 'On-Going',
      completed: 'Completed',
      'on-hold': 'On-Hold',
      'on hold': 'On-Hold',
      onhold: 'On-Hold',
    };

    // Return mapped format or keep original if no mapping found
    return statusMap[normalized] || status;
  };

  const getStatusColor = (status: string) => {
    if (!status) return { bg: '#E5E7EB', color: '#374151' };

    // Normalize status for matching (handle various formats)
    const normalized = status
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/_/g, '-');

    // Check normalized status
    if (
      normalized.includes('going') ||
      normalized === 'on-going' ||
      normalized === 'ongoing'
    ) {
      return { bg: '#DBEAFE', color: '#1E40AF' };
    }
    if (normalized.includes('completed')) {
      return { bg: '#D1FAE5', color: '#065F46' };
    }
    if (
      normalized.includes('hold') ||
      normalized === 'on-hold' ||
      normalized === 'onhold'
    ) {
      return { bg: '#FEE2E2', color: '#DC2626' };
    }
    if (
      normalized.includes('yet') ||
      normalized.includes('start') ||
      normalized === 'yet-to-start' ||
      normalized === 'yet to start'
    ) {
      return { bg: '#FEF3C7', color: '#92400E' };
    }

    // Default for unknown statuses
    return { bg: '#E5E7EB', color: '#374151' };
  };

  // Helper function to format and set notes
  const formatAndSetNotes = useCallback(async () => {
    if (!projectId) return;

    // Prevent duplicate API calls - check if already fetching or already loaded
    if (isFetchingNotesRef.current) {
      logger.log(
        '[NotesAndTasksPanel] Already fetching notes, skipping duplicate call'
      );
      return;
    }

    // Set fetching flag immediately to prevent race conditions
    isFetchingNotesRef.current = true;
    setLoadingNotes(true);

    try {
      logger.log('[NotesAndTasksPanel] Fetching notes list...');
      const notesData = await getProjectNotes(projectId);
      logger.log('[NotesAndTasksPanel] Notes data received:', notesData);

      if (!notesData || !Array.isArray(notesData)) {
        logger.warn(
          '[NotesAndTasksPanel] Invalid notes data received:',
          notesData
        );
        setNotes([]);
        notesLoadedRef.current = true;
        setLoadingNotes(false);
        isFetchingNotesRef.current = false;
        return;
      }

      const formattedNotes: Note[] = notesData.map((note: ProjectNote) => ({
        id: note.id,
        date:
          note.date ||
          new Date(note.created_at || '').toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        title: note.title,
        description: note.description || '',
      }));
      logger.log('[NotesAndTasksPanel] Formatted notes:', formattedNotes);
      logger.log(
        '[NotesAndTasksPanel] Setting notes state with',
        formattedNotes.length,
        'notes'
      );
      setNotes(formattedNotes);
      // Mark as loaded after successful fetch
      notesLoadedRef.current = true;
    } catch (error) {
      logger.error('[NotesAndTasksPanel] Error fetching notes:', error);
      setNotes([]);
      notesLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingNotes(false);
      isFetchingNotesRef.current = false;
    }
  }, [projectId]);

  // Helper function to format and set tasks
  const formatAndSetTasks = useCallback(async () => {
    if (!projectId) return;

    // Prevent duplicate API calls - check if already fetching
    if (isFetchingTasksRef.current) {
      logger.log(
        '[NotesAndTasksPanel] Already fetching tasks, skipping duplicate call'
      );
      return;
    }

    // Set fetching flag immediately to prevent race conditions
    isFetchingTasksRef.current = true;
    setLoadingTasks(true);

    try {
      logger.log('[NotesAndTasksPanel] Fetching tasks list...');
      const tasksData = await getProjectTasks(projectId);
      logger.log('[NotesAndTasksPanel] Tasks data received:', tasksData);

      if (!tasksData || !Array.isArray(tasksData)) {
        logger.warn(
          '[NotesAndTasksPanel] Invalid tasks data received:',
          tasksData
        );
        setTasks([]);
        tasksLoadedRef.current = true;
        setLoadingTasks(false);
        isFetchingTasksRef.current = false;
        return;
      }

      const formattedTasks: Task[] = tasksData.map((task: ProjectTask) => {
        // Backend returns assigned_to_name (singular), but frontend expects array
        // Convert single assignee name to array format
        const assigneeNames: string[] = [];
        if (task.assigned_to_name) {
          assigneeNames.push(task.assigned_to_name);
        } else if (task.assignee_names && Array.isArray(task.assignee_names)) {
          assigneeNames.push(...task.assignee_names);
        }

        return {
          id: task.id,
          title: task.title,
          status: formatTaskStatus(task.status || task.status_name || ''),
          assignees: assigneeNames,
          assigneeProfilePic: task.assigned_to_profile_pic || null, // Include profile picture
        };
      });
      logger.log('[NotesAndTasksPanel] Formatted tasks:', formattedTasks);
      logger.log(
        '[NotesAndTasksPanel] Setting tasks state with',
        formattedTasks.length,
        'tasks'
      );
      setTasks(formattedTasks);
      // Mark as loaded after successful fetch
      tasksLoadedRef.current = true;
    } catch (error) {
      logger.error('[NotesAndTasksPanel] Error fetching tasks:', error);
      setTasks([]);
      tasksLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingTasks(false);
      isFetchingTasksRef.current = false;
    }
  }, [projectId]);

  const handleAddNote = async (title: string, description: string) => {
    if (!projectId) return;

    try {
      logger.log('[NotesAndTasksPanel] Creating note...');
      const result = await createProjectNote(projectId, {
        title: title.trim(),
        description: description.trim() || undefined,
      });

      if (result.success) {
        logger.log(
          '[NotesAndTasksPanel] Note created successfully, refreshing list...'
        );
        // Close modal first
        setOpenNoteModal(false);
        // Reset the loaded ref to allow fresh data load
        notesLoadedRef.current = false;
        // Call list API to refresh notes - this will show the new note in the box
        await formatAndSetNotes();
        logger.log('[NotesAndTasksPanel] Notes list refreshed after create');
        Swal.fire({
          icon: 'success',
          title: 'Note created!',
          text: 'The note has been added successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        logger.error('Failed to create note:', result.message);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.message || 'Failed to create note. Please try again.',
        });
      }
    } catch (error: any) {
      logger.error('Error creating note:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to create note. Please try again.',
      });
    }
  };

  const handleEditNote = async (title: string, description: string) => {
    if (!projectId || !selectedNote) return;

    try {
      logger.log('[NotesAndTasksPanel] Updating note:', selectedNote.id);
      // Call Edit API
      const result = await updateProjectNote(projectId, selectedNote.id, {
        title: title.trim(),
        description: description.trim() || undefined,
      });

      if (result.success) {
        logger.log('[NotesAndTasksPanel] Note updated, refreshing list...');
        // Close edit modal
        setOpenEditNoteModal(false);
        setSelectedNote(null);
        // Call List API to refresh notes
        await formatAndSetNotes();
        Swal.fire({
          icon: 'success',
          title: 'Note updated!',
          text: 'The note has been updated successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        logger.error('Failed to update note:', result.message);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.message || 'Failed to update note. Please try again.',
        });
      }
    } catch (error: any) {
      logger.error('Error updating note:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to update note. Please try again.',
      });
    }
  };

  // Handle opening edit modal - call View API first to prefill form
  const handleOpenEditNote = async (noteId: string) => {
    if (!projectId) return;

    try {
      logger.log('[NotesAndTasksPanel] Opening edit for note:', noteId);
      // Call View API to get latest note data
      const noteData = await getProjectNote(projectId, noteId);

      if (noteData) {
        const formattedNote: Note = {
          id: noteData.id,
          date:
            noteData.date ||
            new Date(noteData.created_at || '').toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          title: noteData.title,
          description: noteData.description || '',
        };
        setSelectedNote(formattedNote);
        setOpenViewNoteModal(false);
        setOpenEditNoteModal(true);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Note not found.',
        });
      }
    } catch (error: any) {
      logger.error('Error fetching note for edit:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to load note. Please try again.',
      });
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!projectId) return;

    const result = await Swal.fire({
      icon: 'warning',
      title: 'Delete Note?',
      text: 'Are you sure you want to delete this note? This action cannot be undone.',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      allowOutsideClick: false,
      allowEscapeKey: true,
    });

    if (result.isConfirmed) {
      try {
        logger.log('[NotesAndTasksPanel] Calling Delete API for note:', noteId);
        // Call Delete API
        const success = await deleteProjectNote(projectId, noteId);
        logger.log('[NotesAndTasksPanel] Delete API response:', success);

        if (success) {
          logger.log(
            '[NotesAndTasksPanel] Note deleted successfully, refreshing list...'
          );
          // Close view modal if open
          setOpenViewNoteModal(false);
          setSelectedNote(null);
          // Reset loaded ref to allow fresh fetch
          notesLoadedRef.current = false;
          // Call list API only once to refresh notes (isFetchingNotesRef prevents duplicates)
          await formatAndSetNotes();
          logger.log('[NotesAndTasksPanel] List API called once after delete');
          Swal.fire({
            icon: 'success',
            title: 'Note deleted!',
            text: 'The note has been deleted successfully.',
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to delete note. Please try again.',
          });
        }
      } catch (error: any) {
        logger.error('[NotesAndTasksPanel] Error deleting note:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.message || 'Failed to delete note. Please try again.',
        });
      }
    }
  };

  const handleViewNote = async (noteId: string) => {
    if (!projectId) return;

    try {
      logger.log('[NotesAndTasksPanel] Viewing note:', noteId);
      const noteData = await getProjectNote(projectId, noteId);

      if (noteData) {
        const formattedNote: Note = {
          id: noteData.id,
          date:
            noteData.date ||
            new Date(noteData.created_at || '').toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
          title: noteData.title,
          description: noteData.description || '',
        };
        setSelectedNote(formattedNote);
        setOpenViewNoteModal(true);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Note not found.',
        });
      }
    } catch (error: any) {
      logger.error('Error viewing note:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to load note. Please try again.',
      });
    }
  };

  const handleAddTask = async (taskData: {
    title: string;
    assignee: string;
    estimatedHr: string;
    actualHr: string;
    status: string;
    priority: string;
    description: string;
  }) => {
    if (!projectId) return;

    try {
      // Send status and priority exactly as they come from the master data APIs
      // The backend will handle normalization and matching
      const result = await createProjectTask(projectId, {
        title: taskData.title.trim(),
        description: taskData.description.trim() || undefined,
        status: taskData.status, // Send exact name from master_task_status API (e.g., "Yet to Start")
        priority: taskData.priority, // Send exact name from master_project_priority API (e.g., "High")
        estimatedHr: taskData.estimatedHr || undefined,
        actualHr: taskData.actualHr || undefined,
        assignedTo: taskData.assignee || undefined, // Backend expects singular string, not array
      });

      if (result.success) {
        logger.log('[NotesAndTasksPanel] Task created successfully');

        // Step 1: Create API called ✓ (already done above)

        // Step 2: Call list API to refresh tasks
        logger.log('[NotesAndTasksPanel] Step 2: Calling list API...');
        // Close modal first
        setOpenTaskModal(false);
        // Reset refs to allow fresh data load after creation
        tasksLoadedRef.current = false;
        isFetchingTasksRef.current = false; // Reset fetching flag to allow refresh
        // Call list API to refresh tasks - this will show the new task in the list
        await formatAndSetTasks();
        logger.log('[NotesAndTasksPanel] List API completed - tasks refreshed');

        // Step 3: Call view API to get the created task details
        if (result.taskId) {
          logger.log(
            '[NotesAndTasksPanel] Step 3: Calling view API for task:',
            result.taskId
          );
          try {
            const createdTask = await getProjectTask(projectId, result.taskId);
            if (createdTask) {
              logger.log(
                '[NotesAndTasksPanel] View API completed - task details:',
                createdTask
              );
              // Task details are now available for future edit/delete operations
            } else {
              logger.warn(
                '[NotesAndTasksPanel] View API returned no task data'
              );
            }
          } catch (viewError) {
            logger.error(
              '[NotesAndTasksPanel] Error calling view API:',
              viewError
            );
            // Don't fail the whole operation if view API fails
          }
        } else {
          logger.warn(
            '[NotesAndTasksPanel] No taskId returned from create API, skipping view API call'
          );
        }

        // Step 4: Edit and Delete APIs are ready to be used when needed
        // They will work with the taskId from create/view/list responses
        logger.log(
          '[NotesAndTasksPanel] Edit and Delete APIs are ready to use'
        );

        Swal.fire({
          icon: 'success',
          title: 'Task created!',
          text: 'The task has been added successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        logger.error('Failed to create task:', result.message);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.message || 'Failed to create task. Please try again.',
        });
      }
    } catch (error: any) {
      logger.error('Error creating task:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to create task. Please try again.',
      });
    }
  };

  // Handle viewing a task - call view API and open modal
  const handleViewTask = async (taskId: string) => {
    if (!projectId) return;

    try {
      logger.log('[NotesAndTasksPanel] Viewing task:', taskId);
      const taskData = await getProjectTask(projectId, taskId);

      if (taskData) {
        logger.log('[NotesAndTasksPanel] Task data received:', taskData);
        setSelectedTask(taskData);
        setOpenViewTaskModal(true);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Task not found.',
        });
      }
    } catch (error: any) {
      logger.error('[NotesAndTasksPanel] Error viewing task:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to load task. Please try again.',
      });
    }
  };

  // Handle editing a task - open edit modal with pre-filled data
  const handleEditTask = () => {
    // Close view modal and open edit modal
    setOpenViewTaskModal(false);
    setOpenEditTaskModal(true);
  };

  // Handle saving edited task - call update API
  const handleSaveEditTask = async (taskData: {
    title: string;
    assignee: string;
    estimatedHr: string;
    actualHr: string;
    status: string;
    priority: string;
    description: string;
  }) => {
    if (!projectId || !selectedTask) return;

    try {
      logger.log('[NotesAndTasksPanel] Updating task:', selectedTask.id);
      const result = await updateProjectTask(projectId, selectedTask.id, {
        title: taskData.title.trim(),
        description: taskData.description.trim() || undefined,
        status: taskData.status, // Send exact name from master_task_status API
        priority: taskData.priority, // Send exact name from master_project_priority API
        estimatedHr: taskData.estimatedHr || undefined,
        actualHr: taskData.actualHr || undefined,
        assignedTo: taskData.assignee || undefined, // Backend expects singular string, not array
      });

      if (result.success) {
        logger.log('[NotesAndTasksPanel] Task updated successfully');
        // Close edit modal
        setOpenEditTaskModal(false);

        // Refresh tasks list
        tasksLoadedRef.current = false;
        isFetchingTasksRef.current = false;
        await formatAndSetTasks();

        // Refresh selected task data by calling view API
        try {
          const updatedTask = await getProjectTask(projectId, selectedTask.id);
          if (updatedTask) {
            setSelectedTask(updatedTask);
            // Optionally reopen view modal with updated data
            // setOpenViewTaskModal(true);
          }
        } catch (viewError) {
          logger.error(
            '[NotesAndTasksPanel] Error refreshing task view:',
            viewError
          );
        }

        Swal.fire({
          icon: 'success',
          title: 'Task updated!',
          text: 'The task has been updated successfully.',
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        logger.error(
          '[NotesAndTasksPanel] Failed to update task:',
          result.message
        );
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: result.message || 'Failed to update task. Please try again.',
        });
      }
    } catch (error: any) {
      logger.error('[NotesAndTasksPanel] Error updating task:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error?.message || 'Failed to update task. Please try again.',
      });
    }
  };

  // Handle deleting a task
  const handleDeleteTask = async (taskId: string) => {
    if (!projectId) return;

    const result = await Swal.fire({
      title: 'Delete Task?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DC2626',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      allowOutsideClick: false,
      allowEscapeKey: true,
    });

    if (result.isConfirmed) {
      try {
        logger.log('[NotesAndTasksPanel] Deleting task:', taskId);
        const success = await deleteProjectTask(projectId, taskId);

        if (success) {
          logger.log('[NotesAndTasksPanel] Task deleted successfully');
          // Close view modal
          setOpenViewTaskModal(false);
          setSelectedTask(null);

          // Refresh tasks list
          tasksLoadedRef.current = false;
          isFetchingTasksRef.current = false;
          await formatAndSetTasks();

          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Task has been deleted.',
            timer: 1500,
            showConfirmButton: false,
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to delete task. Please try again.',
          });
        }
      } catch (error: any) {
        logger.error('[NotesAndTasksPanel] Error deleting task:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.message || 'Failed to delete task. Please try again.',
        });
      }
    }
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
        }}
      >
        {/* Notes Panel */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid #E1E1F0',
            backgroundColor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
          }}
        >
          <Box
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              px: 3,
              py: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography fontWeight={600}>Notes</Typography>
            <Button
              variant='outlined'
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={() => {
                // Just open the modal, no API calls
                setOpenNoteModal(true);
              }}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                borderColor: '#fff',
                color: '#fff',
                '&:hover': {
                  borderColor: '#fff',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Add New
            </Button>
          </Box>
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {loadingNotes ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress size={24} />
              </Box>
            ) : notes.length === 0 ? (
              <Typography
                sx={{
                  textAlign: 'center',
                  color: '#6B7280',
                  fontSize: 14,
                  p: 3,
                }}
              >
                No notes yet. Add your first note!
              </Typography>
            ) : (
              notes.map(note => (
                <Paper
                  key={note.id}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: '1px solid #E5E7EB',
                    backgroundColor: '#fff',
                    position: 'relative',
                    cursor: 'pointer',
                    '&:hover': {
                      borderColor: '#1A165B',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    },
                  }}
                  onClick={() => handleViewNote(note.id)}
                >
                  <IconButton
                    size='small'
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      color: '#6B7280',
                      zIndex: 1,
                    }}
                    onClick={e => {
                      e.stopPropagation();
                      // Call View API when clicking menu icon
                      handleViewNote(note.id);
                    }}
                  >
                    <MoreVertIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                  <Typography
                    variant='caption'
                    sx={{
                      color: '#6B7280',
                      fontSize: 12,
                      display: 'block',
                      mb: 1,
                    }}
                  >
                    {note.date}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#111827',
                      mb: 1,
                    }}
                  >
                    {note.title}
                  </Typography>
                  {note.description && (
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: '#6B7280',
                        lineHeight: 1.6,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {note.description}
                    </Typography>
                  )}
                </Paper>
              ))
            )}
          </Box>
        </Paper>

        {/* Tasks Panel */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid #E1E1F0',
            backgroundColor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
          }}
          // Remove automatic loading - tasks load only when user explicitly interacts
        >
          <Box
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              px: 3,
              py: 1.5,
            }}
          >
            <Typography fontWeight={600}>Tasks</Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {loadingTasks ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress size={24} />
              </Box>
            ) : tasks.length === 0 ? (
              <Typography
                sx={{
                  textAlign: 'center',
                  color: '#6B7280',
                  fontSize: 14,
                  p: 3,
                }}
              >
                No tasks yet. Add your first task!
              </Typography>
            ) : (
              tasks.map(task => {
                const statusColors = getStatusColor(task.status);
                return (
                  <Box
                    key={task.id}
                    onClick={() => handleViewTask(task.id)}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      borderBottom: '1px solid #E5E7EB',
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                      '&:last-child': {
                        borderBottom: 'none',
                      },
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: '#111827',
                          mb: 1,
                        }}
                      >
                        {task.title}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.5,
                          flexWrap: 'wrap',
                        }}
                      >
                        <Chip
                          label={task.status}
                          sx={{
                            backgroundColor: statusColors.bg,
                            color: statusColors.color,
                            fontWeight: 500,
                            fontSize: 11,
                            height: 22,
                          }}
                        />
                        <Box sx={{ display: 'flex', gap: -0.5 }}>
                          {task.assignees.length > 0 ? (
                            // Show profile picture if available, otherwise show initial
                            <Avatar
                              src={task.assigneeProfilePic || undefined}
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: 11,
                                bgcolor: '#E5E7EB',
                                color: '#111827',
                                border: '2px solid #fff',
                              }}
                            >
                              {task.assignees[0]
                                ? task.assignees[0].charAt(0).toUpperCase()
                                : '?'}
                            </Avatar>
                          ) : (
                            // No assignee - show placeholder
                            <Avatar
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: 11,
                                bgcolor: '#E5E7EB',
                                color: '#9CA3AF',
                                border: '2px solid #fff',
                              }}
                            >
                              <PersonIcon sx={{ fontSize: 14 }} />
                            </Avatar>
                          )}
                        </Box>
                      </Box>
                    </Box>
                    <IconButton
                      size='small'
                      onClick={e => {
                        e.stopPropagation(); // Prevent triggering the parent onClick
                        handleViewTask(task.id);
                      }}
                      sx={{
                        color: '#6B7280',
                        flexShrink: 0,
                      }}
                    >
                      <MoreVertIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                );
              })
            )}
            <Box sx={{ p: 2, borderTop: '1px solid #E5E7EB' }}>
              <Button
                variant='outlined'
                startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                onClick={() => {
                  // Just open the modal, no API calls
                  setOpenTaskModal(true);
                }}
                fullWidth
                sx={{
                  textTransform: 'none',
                  fontSize: 12,
                  borderColor: '#1A165B',
                  color: '#1A165B',
                  '&:hover': {
                    borderColor: '#130F3B',
                    backgroundColor: '#F3F0FF',
                  },
                }}
              >
                Add New
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>

      <AddTaskModal
        open={openTaskModal}
        onClose={() => setOpenTaskModal(false)}
        onSave={handleAddTask}
      />
      <AddNoteModal
        open={openNoteModal}
        onClose={() => setOpenNoteModal(false)}
        onAdd={handleAddNote}
      />
      {selectedNote && (
        <>
          <EditNoteModal
            open={openEditNoteModal}
            onClose={() => {
              setOpenEditNoteModal(false);
              setSelectedNote(null);
            }}
            onSave={handleEditNote}
            note={selectedNote}
          />
          <ViewNoteModal
            open={openViewNoteModal}
            onClose={() => {
              setOpenViewNoteModal(false);
              setSelectedNote(null);
            }}
            onEdit={() => {
              // Call View API to prefill form, then open edit modal
              if (selectedNote) {
                handleOpenEditNote(selectedNote.id);
              }
            }}
            onDelete={() => handleDeleteNote(selectedNote.id)}
            note={selectedNote}
          />
        </>
      )}
      {selectedTask && (
        <>
          <ViewTaskModal
            open={openViewTaskModal}
            onClose={() => {
              setOpenViewTaskModal(false);
              setSelectedTask(null);
            }}
            onEdit={handleEditTask}
            onDelete={() => {
              if (selectedTask) {
                handleDeleteTask(selectedTask.id);
              }
            }}
            task={selectedTask}
          />
          <EditTaskModal
            open={openEditTaskModal}
            onClose={() => {
              setOpenEditTaskModal(false);
              // Optionally keep selectedTask for reopening view modal
            }}
            onSave={handleSaveEditTask}
            task={selectedTask}
          />
        </>
      )}
    </>
  );
};

export default NotesAndTasksPanel;
