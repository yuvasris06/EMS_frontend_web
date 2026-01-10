import { create } from 'zustand';

import {
  PayslipTemplate,
  DEFAULT_PAYSLIP_TEMPLATES,
} from '../types/payslipTemplate';

interface PayslipTemplateState {
  templates: PayslipTemplate[];
  selectedTemplateId: string | null;
  activeTemplateId: string | null;

  // Actions
  setTemplates: (templates: PayslipTemplate[]) => void;
  addTemplate: (template: PayslipTemplate) => void;
  updateTemplate: (id: string, updates: Partial<PayslipTemplate>) => void;
  deleteTemplate: (id: string) => void;
  selectTemplate: (id: string | null) => void;
  setActiveTemplate: (id: string | null) => void;
  getSelectedTemplate: () => PayslipTemplate | null;
  getActiveTemplate: () => PayslipTemplate | null;
  resetToDefaults: () => void;
}

export const usePayslipTemplateStore = create<PayslipTemplateState>(
  (set, get) => ({
    templates: DEFAULT_PAYSLIP_TEMPLATES,
    selectedTemplateId: null,
    activeTemplateId:
      DEFAULT_PAYSLIP_TEMPLATES.find(t => t.isDefault)?.id || null,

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
        templates: DEFAULT_PAYSLIP_TEMPLATES,
        selectedTemplateId: null,
        activeTemplateId:
          DEFAULT_PAYSLIP_TEMPLATES.find(t => t.isDefault)?.id || null,
      }),
  })
);
