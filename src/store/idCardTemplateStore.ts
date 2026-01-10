import { create } from 'zustand';

import {
  IdCardTemplate,
  DEFAULT_ID_CARD_TEMPLATES,
} from '../types/idCardTemplate';

interface IdCardTemplateState {
  templates: IdCardTemplate[];
  selectedTemplateId: string | null;
  activeTemplateId: string | null;

  // Actions
  setTemplates: (templates: IdCardTemplate[]) => void;
  addTemplate: (template: IdCardTemplate) => void;
  updateTemplate: (id: string, updates: Partial<IdCardTemplate>) => void;
  deleteTemplate: (id: string) => void;
  selectTemplate: (id: string | null) => void;
  setActiveTemplate: (id: string | null) => void;
  getSelectedTemplate: () => IdCardTemplate | null;
  getActiveTemplate: () => IdCardTemplate | null;
  resetToDefaults: () => void;
}

export const useIdCardTemplateStore = create<IdCardTemplateState>(
  (set, get) => ({
    templates: DEFAULT_ID_CARD_TEMPLATES,
    selectedTemplateId: null,
    activeTemplateId:
      DEFAULT_ID_CARD_TEMPLATES.find(t => t.isDefault)?.id || null,

    setTemplates: templates => set({ templates }),

    addTemplate: template =>
      set(state => ({
        templates: [...state.templates, template],
      })),

    updateTemplate: (id, updates) =>
      set(state => ({
        templates: state.templates.map(t =>
          t.id === id
            ? { ...t, ...updates, updatedAt: new Date().toISOString() }
            : t
        ),
      })),

    deleteTemplate: id =>
      set(state => ({
        templates: state.templates.filter(t => t.id !== id),
        selectedTemplateId:
          state.selectedTemplateId === id ? null : state.selectedTemplateId,
        activeTemplateId:
          state.activeTemplateId === id ? null : state.activeTemplateId,
      })),

    selectTemplate: id => set({ selectedTemplateId: id }),

    setActiveTemplate: id => set({ activeTemplateId: id }),

    getSelectedTemplate: () => {
      const state = get();
      return (
        state.templates.find(t => t.id === state.selectedTemplateId) || null
      );
    },

    getActiveTemplate: () => {
      const state = get();
      return state.templates.find(t => t.id === state.activeTemplateId) || null;
    },

    resetToDefaults: () =>
      set({
        templates: DEFAULT_ID_CARD_TEMPLATES,
        selectedTemplateId: null,
        activeTemplateId:
          DEFAULT_ID_CARD_TEMPLATES.find(t => t.isDefault)?.id || null,
      }),
  })
);
