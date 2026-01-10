import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddWorkLocationPage from './AddWorkLocationPage';
import EditWorkLocationPage from './EditWorkLocationPage';
import ViewWorkLocationPage from './ViewWorkLocationPage';

export interface WorkLocationRecord {
  id: string;
  locationName: string;
  altitude: string;
  latitude: string;
  country: string;
  state: string;
  city: string;
  street: string;
  pincode: string;
  status: 'Active' | 'Inactive';
}

const WORK_LOCATION_DATA: WorkLocationRecord[] = [
  {
    id: 'WL-001',
    locationName: 'Solinganallur',
    altitude: '12.9791',
    latitude: '80.2180',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: '100 Feet Rd',
    pincode: '600042',
    status: 'Active',
  },
  {
    id: 'WL-002',
    locationName: 'Tharamani',
    altitude: '13.0078',
    latitude: '80.2206',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'Mount Road',
    pincode: '600113',
    status: 'Active',
  },
  {
    id: 'WL-003',
    locationName: 'Guindy',
    altitude: '13.0547',
    latitude: '80.2570',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'Usman Rd',
    pincode: '600017',
    status: 'Active',
  },
  {
    id: 'WL-004',
    locationName: 'Perungudi',
    altitude: '12.9700',
    latitude: '80.2490',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'OMR Service Rd',
    pincode: '600096',
    status: 'Inactive',
  },
  {
    id: 'WL-005',
    locationName: 'Velachery',
    altitude: '12.9801',
    latitude: '80.2215',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'Velachery Main Rd',
    pincode: '600042',
    status: 'Active',
  },
  {
    id: 'WL-006',
    locationName: 'Adyar',
    altitude: '13.0060',
    latitude: '80.2575',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'LB Road',
    pincode: '600020',
    status: 'Active',
  },
  {
    id: 'WL-007',
    locationName: 'Kodambakkam',
    altitude: '13.0520',
    latitude: '80.2212',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'Arcot Rd',
    pincode: '600024',
    status: 'Inactive',
  },
  {
    id: 'WL-008',
    locationName: 'Anna Nagar',
    altitude: '13.0875',
    latitude: '80.2130',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: '3rd Ave',
    pincode: '600040',
    status: 'Active',
  },
  {
    id: 'WL-009',
    locationName: 'Tambaram',
    altitude: '12.9249',
    latitude: '80.1278',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'GST Rd',
    pincode: '600045',
    status: 'Active',
  },
  {
    id: 'WL-010',
    locationName: 'Ambattur',
    altitude: '13.1149',
    latitude: '80.1548',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    street: 'Ambattur Industrial Estate',
    pincode: '600053',
    status: 'Inactive',
  },
];

const TOTAL_WORK_LOCATION_RECORDS = WORK_LOCATION_DATA.length;

const WorkLocationPage: React.FC = () => {
  const ROWS_PER_PAGE = 10;
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<WorkLocationRecord | null>(
    null
  );

  const filteredLocations = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? WORK_LOCATION_DATA.filter(record =>
          [
            record.locationName,
            record.city,
            record.state,
            record.country,
            record.street,
          ]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : WORK_LOCATION_DATA;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.locationName.localeCompare(b.locationName)
        : b.locationName.localeCompare(a.locationName)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredLocations.slice(start, start + ROWS_PER_PAGE);
  }, [filteredLocations, page]);

  const totalPages = Math.max(
    1,
    Math.ceil(TOTAL_WORK_LOCATION_RECORDS / ROWS_PER_PAGE)
  );

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
  };

  const displayedFrom =
    filteredLocations.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const displayedTo = Math.min(page * ROWS_PER_PAGE, filteredLocations.length);

  const columns = useMemo<Column<WorkLocationRecord>[]>(
    () => [
      {
        header: 'S.No',
        accessor: 'id',
        minWidth: 80,
        render: (_value, _row, index) => (
          <Typography fontWeight={400}>
            {String((page - 1) * ROWS_PER_PAGE + index + 1).padStart(2, '0')}
          </Typography>
        ),
      },
      {
        header: 'Location Name',
        accessor: 'locationName',
        minWidth: 200,
        cellStyle: { fontWeight: 400, color: '#25224A' },
      },
      { header: 'Altitude', accessor: 'altitude', minWidth: 120 },
      { header: 'Latitude', accessor: 'latitude', minWidth: 120 },
      { header: 'Country', accessor: 'country', minWidth: 140 },
      { header: 'State', accessor: 'state', minWidth: 150 },
      { header: 'City', accessor: 'city', minWidth: 150 },
      { header: 'Street', accessor: 'street', minWidth: 200 },
      { header: 'Pincode', accessor: 'pincode', minWidth: 120 },
      {
        header: 'Status',
        accessor: 'status',
        minWidth: 120,
        render: status => (
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 400,
              color: status === 'Active' ? '#16A34A' : '#DC2626',
            }}
          >
            {status}
          </Typography>
        ),
      },
      {
        header: 'View',
        accessor: 'id',
        minWidth: 80,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#4B4B7C' }}
            onClick={event => {
              event.stopPropagation();
              setActiveRecord(row);
              setIsViewOpen(true);
            }}
          >
            <VisibilityOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
      {
        header: 'Edit',
        accessor: 'locationName',
        minWidth: 80,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#4B4B7C' }}
            onClick={event => {
              event.stopPropagation();
              setActiveRecord(row);
              setIsEditOpen(true);
            }}
          >
            <EditOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
      {
        header: 'Delete',
        accessor: 'altitude',
        minWidth: 80,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#DC2626' }}
            onClick={event => {
              event.stopPropagation();
              console.info('Delete work location', row.id);
            }}
          >
            <DeleteOutlineOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
    ],
    [page]
  );

  return (
    <>
      <MasterTableCard<WorkLocationRecord>
        title='Work Location'
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc(prev => !prev)}
        page={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        displayedFrom={displayedFrom}
        displayedTo={displayedTo}
        totalCount={TOTAL_WORK_LOCATION_RECORDS}
        addLabel='Add Work Location'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddWorkLocationPage
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />
      <EditWorkLocationPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
      <ViewWorkLocationPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default WorkLocationPage;
