import { create } from 'zustand';

import {
  EmployeeCardTemplate,
  DEFAULT_EMPLOYEE_CARD_TEMPLATE,
} from '../types/employeeCardTemplate';

interface EmployeeCardTemplateState {
  currentTemplate: EmployeeCardTemplate;
  templates: EmployeeCardTemplate[];
  setTemplate: (template: EmployeeCardTemplate) => void;
  updateTemplate: (
    templateId: string,
    updates: Partial<EmployeeCardTemplate>
  ) => void;
  addTemplate: (template: EmployeeCardTemplate) => void;
  resetToDefault: () => void;
}

export const useEmployeeCardTemplateStore = create<EmployeeCardTemplateState>(
  set => ({
    currentTemplate: DEFAULT_EMPLOYEE_CARD_TEMPLATE,
    templates: [DEFAULT_EMPLOYEE_CARD_TEMPLATE],

    setTemplate: template => set({ currentTemplate: template }),

    updateTemplate: (templateId, updates) =>
      set(state => {
        const updatedTemplates = state.templates.map(t =>
          t.id === templateId ? { ...t, ...updates } : t
        );
        const updatedCurrent =
          state.currentTemplate.id === templateId
            ? { ...state.currentTemplate, ...updates }
            : state.currentTemplate;

        return {
          templates: updatedTemplates,
          currentTemplate: updatedCurrent,
        };
      }),

    addTemplate: template =>
      set(state => ({
        templates: [...state.templates, template],
      })),

    resetToDefault: () =>
      set({
        currentTemplate: DEFAULT_EMPLOYEE_CARD_TEMPLATE,
      }),
  })
);
