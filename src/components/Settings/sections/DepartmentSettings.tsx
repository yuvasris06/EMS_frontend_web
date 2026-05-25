import React, { useState } from 'react';

import { API_ENDPOINTS } from '../../../constants/api';
import { useMasterData } from '../../../hooks/useMasterData';
import { formatTableDate } from '../../../utils/dateFormatter';
import { MasterSettings, MasterRecord } from '../components/MasterSettings';

import AddDepartmentModal from './AddDepartmentModal';

export interface DepartmentRecord extends MasterRecord {
  department: string;
}

const DepartmentSettings: React.FC = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const transformResponse = (data: any): DepartmentRecord[] => {
    const departments = data.departments || [];
    return departments.map((dept: any) => ({
      id: dept.id,
      name: dept.name,
      department: dept.name,
      workspaceId: dept.workspaceDepartmentId,
      createdOn: formatTableDate(dept.createdOn),
      updatedOn: formatTableDate(dept.updatedOn),
      description: dept.description || '',
    }));
  };

  const { records, loading, fetchData, deleteRecord } =
    useMasterData<DepartmentRecord>({
      fetchEndpoint: API_ENDPOINTS.SETTINGS.DEPARTMENT.LIST,
      deleteEndpoint: API_ENDPOINTS.SETTINGS.DEPARTMENT.DELETE,
      transformResponse,
      entityName: 'Department',
    });

  const handleAddDepartment = () => {
    fetchData();
  };

  return (
    <>
      <MasterSettings<DepartmentRecord>
        title='Department'
        records={records}
        loading={loading}
        onAdd={() => setIsAddModalOpen(true)}
        onDelete={deleteRecord}
        searchPlaceholder='Search by department'
        addLabel='Add Department'
        nameField='department'
      />

      <AddDepartmentModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddDepartment}
      />
    </>
  );
};

export default DepartmentSettings;
