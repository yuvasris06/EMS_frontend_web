import AssignmentIcon from '@mui/icons-material/Assignment';
import EventNoteIcon from '@mui/icons-material/EventNote';
import GroupIcon from '@mui/icons-material/Group';
import PeopleIcon from '@mui/icons-material/People';

export const MOCK_DASHBOARD_DATA = [
  {
    label: "Total No of Employee's",
    value: '250',
    icon: PeopleIcon,
    iconBgColor: '#28597A',
    bgColor: '#B6CEDC',
    iconColor: '#fff',
    labelColor: '#28597A',
  },
  {
    label: "Total No of Project's",
    value: '10/15',
    icon: AssignmentIcon,
    iconBgColor: '#D17926',
    bgColor: '#E7C9A8',
    iconColor: '#fff',
    labelColor: '#D17926',
  },
  {
    label: 'Total No of Clients',
    value: '159',
    icon: GroupIcon,
    iconBgColor: '#258D51',
    bgColor: '#BFE9D1',
    iconColor: '#fff',
    labelColor: '#258D51',
  },
  {
    label: 'Attendance Overview',
    value: '248/250',
    icon: EventNoteIcon,
    iconBgColor: '#9A4F62',
    bgColor: '#E8D2D5',
    iconColor: '#fff',
    labelColor: '#9A4F62',
  },
];
