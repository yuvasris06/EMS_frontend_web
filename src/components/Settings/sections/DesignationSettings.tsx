import React, { useState } from 'react';

import { API_ENDPOINTS } from '../../../constants/api';
import { useMasterData } from '../../../hooks/useMasterData';
import { formatTableDate } from '../../../utils/dateFormatter';
import { MasterSettings, MasterRecord } from '../components/MasterSettings';

import AddDesignationModal from './AddDesignationModal';

export interface DesignationRecord extends MasterRecord {
  designation: string;
}

const DesignationSettings: React.FC = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const transformResponse = (data: any): DesignationRecord[] => {
    const designations = data.designations || [];
    return designations.map((desig: any) => ({
      id: desig.id,
      name: desig.name,
      designation: desig.name,
      workspaceId: desig.workspaceDesignationId,
      createdOn: formatTableDate(desig.createdOn),
      updatedOn: formatTableDate(desig.updatedOn),
      description: desig.description || '',
    }));
  };

  const { records, loading, fetchData, deleteRecord } =
    useMasterData<DesignationRecord>({
      fetchEndpoint: API_ENDPOINTS.SETTINGS.DESIGNATION.LIST,
      deleteEndpoint: API_ENDPOINTS.SETTINGS.DESIGNATION.DELETE,
      transformResponse,
      entityName: 'Designation',
    });

  const handleAddDesignation = () => {
    fetchData();
  };

  return (
    <>
      <MasterSettings<DesignationRecord>
        title='Designation'
        records={records}
        loading={loading}
        onAdd={() => setIsAddModalOpen(true)}
        onDelete={deleteRecord}
        searchPlaceholder='Search by designation'
        addLabel='Add Designation'
        nameField='designation'
      />

      <AddDesignationModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddDesignation}
      />
    </>
  );
};

export default DesignationSettings;
