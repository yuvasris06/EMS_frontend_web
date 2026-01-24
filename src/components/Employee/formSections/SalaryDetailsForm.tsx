import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import {
  Box,
  TextField,
  MenuItem,
  Typography,
  Button,
  Link,
  InputAdornment,
  Dialog,
  DialogContent,
  DialogActions,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import dayjs, { Dayjs } from 'dayjs';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { z, ZodIssue } from 'zod';

import { salarySchema } from '../../Schema/employeeFormSchema';
import { initialSalaryInfo } from '../../Schema/employeeInitialStates';

const paymentCycles = ['Monthly', 'Quarterly', 'Yearly'];

export type SalaryInfoData = z.infer<typeof salarySchema>;

interface SalaryInfoFormProps {
  values?: SalaryInfoData;
  onChange: (data: SalaryInfoData) => void;
  onContinue: () => void;
  onBack: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const SalaryInfoForm: React.FC<SalaryInfoFormProps> = React.memo(
  ({
    values = initialSalaryInfo, // ✅ ensures default initialization
    onChange,
    onContinue,
    onBack,
    mode = 'create',
  }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [errors, setErrors] = useState<
      Partial<Record<keyof SalaryInfoData, string>>
    >({});
    const [openDialog, setOpenDialog] = useState(false);

    const [tempProbation, setTempProbation] = useState({
      start: values.probationStart ? dayjs(values.probationStart) : null,
      end: values.probationEnd ? dayjs(values.probationEnd) : null,
    });

    // Use ref to store latest values to avoid dependency on values in callbacks
    const valuesRef = useRef(values);
    useEffect(() => {
      valuesRef.current = values;
    }, [values]);

    // ✅ Ensure the form always has the correct structure (even if partially empty)
    // Only run once on mount, not on every values change
    const hasInitializedRef = useRef(false);
    useEffect(() => {
      if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
        onChange({ ...initialSalaryInfo, ...values });
      }
    }, []); // Empty deps - only run once

    const validateField = useCallback(
      (field: keyof SalaryInfoData, value: string) => {
        const currentValues = valuesRef.current;
        const result = salarySchema.safeParse({
          ...currentValues,
          [field]: value,
        });
        if (!result.success) {
          const err = result.error.issues.find(
            (e: ZodIssue) => e.path[0] === field
          );
          setErrors(prev => ({ ...prev, [field]: err?.message || '' }));
        } else {
          setErrors(prev => ({ ...prev, [field]: '' }));
        }
      },
      []
    );

    const handleChange = useCallback(
      (field: keyof SalaryInfoData) =>
        (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          const value = event.target.value;
          const currentValues = valuesRef.current;
          onChange({ ...currentValues, [field]: value });
          validateField(field, value);
        },
      [onChange, validateField]
    );

    const handleContinueClick = () => {
      const result = salarySchema.safeParse(values);
      if (result.success) {
        setErrors({});
        onContinue();
      } else {
        const fieldErrors: Partial<Record<keyof SalaryInfoData, string>> = {};
        result.error.issues.forEach((err: ZodIssue) => {
          const key = err.path[0] as keyof SalaryInfoData;
          fieldErrors[key] = err.message;
        });
        setErrors(fieldErrors);
      }
    };

    const handleAddAllowance = () => {
      onChange({
        ...values,
        allowances: [
          ...(values.allowances || []),
          { name: '', amount: '', description: '' },
        ],
      });
    };

    const handleAllowanceChange = (
      index: number,
      field: string,
      value: string
    ) => {
      const updated = values.allowances.map((item: any, idx: number) =>
        idx === index ? { ...item, [field]: value } : item
      );
      onChange({ ...values, allowances: updated });
    };

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          maxWidth: 900,
          m: '0 auto',
          pb: 2,
        }}
      >
        <Typography variant='h6' fontWeight={700} mb={2}>
          Salary Information
        </Typography>

        {/* Row 1 */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2.5,
            mb: 2,
          }}
        >
          <TextField
            select
            label='Payment cycle'
            value={values.paymentCycle}
            onChange={handleChange('paymentCycle')}
            error={!!errors.paymentCycle}
            helperText={errors.paymentCycle}
            fullWidth
            sx={fieldStyle}
            disabled={mode === 'view'}
          >
            <MenuItem value=''>Select</MenuItem>
            {paymentCycles.map(cycle => (
              <MenuItem key={cycle} value={cycle}>
                {cycle}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label='Basic salary'
            value={values.basicSalary}
            onChange={handleChange('basicSalary')}
            error={!!errors.basicSalary}
            helperText={errors.basicSalary}
            fullWidth
            sx={fieldStyle}
            disabled={mode === 'view'}
          />

          <TextField
            label='Probation period'
            value={
              values.probationStart && values.probationEnd
                ? `${dayjs(values.probationStart).format('DD/MM/YY')} to ${dayjs(
                    values.probationEnd
                  ).format('DD/MM/YY')}`
                : ''
            }
            onClick={() => setOpenDialog(true)}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <InputAdornment position='end'>
                  <CalendarMonthIcon sx={{ color: '#18186a' }} />
                </InputAdornment>
              ),
            }}
            error={!!errors.probationStart || !!errors.probationEnd}
            helperText={errors.probationStart || errors.probationEnd}
            fullWidth
            sx={fieldStyle}
            disabled={mode === 'view'}
          />
        </Box>

        {/* Row 2 */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2.5,
            mb: 2,
          }}
        >
          <TextField
            label='HRA'
            value={values.hra}
            onChange={handleChange('hra')}
            error={!!errors.hra}
            helperText={errors.hra}
            fullWidth
            sx={fieldStyle}
            disabled={mode === 'view'}
          />
          <Box />
          <Box />
        </Box>

        {/* Allowances */}
        <Typography variant='subtitle1' fontWeight={700} mt={4} mb={1}>
          Allowances
        </Typography>
        {values.allowances.map((a: any, idx: number) => (
          <Box
            key={idx}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 2.5,
              mb: 2,
            }}
          >
            <TextField
              label='Allowance name'
              value={a.name}
              onChange={e => handleAllowanceChange(idx, 'name', e.target.value)}
              fullWidth
              sx={fieldStyle}
              disabled={mode === 'view'}
            />
            <TextField
              label='Allowance amount'
              type='number'
              inputMode='decimal'
              value={a.amount}
              onChange={e =>
                handleAllowanceChange(idx, 'amount', e.target.value)
              }
              fullWidth
              sx={fieldStyle}
              disabled={mode === 'view'}
            />
            <TextField
              label='Description'
              value={a.description}
              onChange={e =>
                handleAllowanceChange(idx, 'description', e.target.value)
              }
              fullWidth
              sx={fieldStyle}
              disabled={mode === 'view'}
            />
          </Box>
        ))}

        <Box sx={{ mb: 3 }}>
          {mode !== 'view' && (
            <Link
              component='button'
              underline='none'
              color='primary'
              onClick={handleAddAllowance}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                fontWeight: 500,
              }}
            >
              <AddCircleOutlineIcon fontSize='small' /> Add more
            </Link>
          )}
        </Box>

        {/* Buttons */}
        <Box
          sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}
        >
          <Button
            variant='outlined'
            onClick={onBack}
            sx={{
              minWidth: 120,
              textTransform: 'none',
              backgroundColor: '#f5f5f5',
              color: '#222',
              borderColor: '#ccc',
              '&:hover': { backgroundColor: '#e0e0e0', borderColor: '#aaa' },
            }}
          >
            Back
          </Button>
          {mode !== 'view' && (
            <Button
              variant='contained'
              onClick={handleContinueClick}
              sx={{
                minWidth: 120,
                textTransform: 'none',
                backgroundColor: '#18186a',
                '&:hover': { backgroundColor: '#14113d' },
              }}
            >
              {mode === 'edit' ? 'Save' : 'Continue'}
            </Button>
          )}
        </Box>

        {/* Probation Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth={false}
          PaperProps={{
            sx: {
              borderRadius: 3,
              p: 0,
              backgroundColor: '#f9f9fc',
              width: isMobile ? 380 : 600,
              minHeight: 100,
              boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
              border: '1.5px solid #e0e0e0',
              overflow: 'visible',
              display: 'flex',
              flexDirection: 'column',
            },
          }}
        >
          <DialogContent
            sx={{
              flex: 1,
              background: '#f9f9fc',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              px: isMobile ? 1 : 2,
              py: isMobile ? 1 : 1.5,
              minHeight: 'auto',
              overflow: 'visible',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: isMobile ? 2 : 3,
                width: '100%',
                maxWidth: isMobile ? 360 : 540,
              }}
            >
              {/* FROM Calendar Box */}
              <Box
                sx={{
                  width: 260,
                  bgcolor: '#fff',
                  borderRadius: 2,
                  border: '1.5px solid #e0e0e0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  p: 1,
                }}
              >
                <Typography
                  variant='subtitle2'
                  sx={{
                    color: '#232373',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    mb: 0.5,
                  }}
                >
                  From
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <DateCalendar
                    value={
                      values.probationStart
                        ? dayjs(values.probationStart)
                        : null
                    }
                    onChange={(date: Dayjs | null) => {
                      if (!date) {
                        onChange({
                          ...values,
                          probationStart: '',
                          probationEnd: '',
                        });
                        return;
                      }
                      const newFrom = dayjs(date);
                      const currentTo = values.probationEnd
                        ? dayjs(values.probationEnd)
                        : null;
                      onChange({
                        ...values,
                        probationStart: newFrom.format('YYYY-MM-DD'),
                        probationEnd:
                          currentTo && currentTo.isBefore(newFrom)
                            ? ''
                            : values.probationEnd,
                      });
                    }}
                    sx={{
                      width: '100%',
                      '& .MuiPickersLayout-root': {
                        padding: 0,
                      },
                      '& .MuiPickersLayout-contentWrapper': {
                        padding: 0,
                      },
                      '& .MuiDayCalendar-root': {
                        margin: 0,
                      },
                      '& .MuiDayCalendar-monthContainer': {
                        margin: 0,
                      },
                      '& .MuiPickersCalendarHeader-root': {
                        margin: 0,
                        padding: '4px 0',
                      },
                      '& .MuiDayCalendar-weekContainer': {
                        marginBottom: 0,
                      },
                      '& .MuiPickersDay-root': {
                        width: 30,
                        height: 30,
                        fontSize: '0.9rem',
                        margin: 0,
                        textAlign: 'center',
                      },
                      '& .MuiPickersCalendarHeader-label': {
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#232373',
                      },
                      '& .MuiDayCalendar-weekDayLabel': {
                        width: 30,
                        minWidth: 30,
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: '#232373',
                        m: 0,
                        p: 0,
                      },
                      minWidth: 210,
                    }}
                  />
                </Box>
                <Typography
                  variant='body2'
                  sx={{
                    mt: 0,
                    fontSize: '0.8rem',
                    color: values.probationStart ? '#18186a' : '#999',
                    fontWeight: 500,
                    textAlign: 'center',
                  }}
                >
                  {values.probationStart
                    ? dayjs(values.probationStart).format('DD/MM/YYYY')
                    : 'No date selected'}
                </Typography>
              </Box>

              {/* TO Calendar Box */}
              <Box
                sx={{
                  width: 260,
                  bgcolor: '#fff',
                  borderRadius: 2,
                  border: '1.5px solid #e0e0e0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  p: 1,
                }}
              >
                <Typography
                  variant='subtitle2'
                  sx={{
                    color: '#232373',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    mb: 0.5,
                  }}
                >
                  To
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <DateCalendar
                    value={
                      values.probationEnd ? dayjs(values.probationEnd) : null
                    }
                    minDate={
                      values.probationStart
                        ? dayjs(values.probationStart)
                        : undefined
                    }
                    onChange={(date: Dayjs | null) => {
                      if (!date) {
                        onChange({ ...values, probationEnd: '' });
                        return;
                      }
                      const newTo = dayjs(date);
                      const currentFrom = values.probationStart
                        ? dayjs(values.probationStart)
                        : null;
                      if (currentFrom && newTo.isBefore(currentFrom)) {
                        setErrors(prev => ({
                          ...prev,
                          probationEnd:
                            'End date cannot be earlier than start date',
                        }));
                        return;
                      }

                      onChange({
                        ...values,
                        probationEnd: newTo.format('YYYY-MM-DD'),
                      });
                    }}
                    sx={{
                      width: '100%',
                      '& .MuiPickersLayout-root': {
                        padding: 0,
                      },
                      '& .MuiPickersLayout-contentWrapper': {
                        padding: 0,
                      },
                      '& .MuiDayCalendar-root': {
                        margin: 0,
                      },
                      '& .MuiDayCalendar-monthContainer': {
                        margin: 0,
                      },
                      '& .MuiPickersCalendarHeader-root': {
                        margin: 0,
                        padding: '4px 0',
                      },
                      '& .MuiDayCalendar-weekContainer': {
                        marginBottom: 0,
                      },
                      '& .MuiPickersDay-root': {
                        width: 30,
                        height: 30,
                        fontSize: '0.9rem',
                        margin: 0,
                        textAlign: 'center',
                      },
                      '& .MuiPickersCalendarHeader-label': {
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#232373',
                      },
                      '& .MuiDayCalendar-weekDayLabel': {
                        width: 30,
                        minWidth: 30,
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: '#232373',
                        m: 0,
                        p: 0,
                      },
                      minWidth: 210,
                    }}
                  />
                </Box>
                <Typography
                  variant='body2'
                  sx={{
                    mt: 0,
                    fontSize: '0.8rem',
                    color: values.probationEnd ? '#18186a' : '#999',
                    fontWeight: 500,
                    textAlign: 'center',
                  }}
                >
                  {values.probationEnd
                    ? dayjs(values.probationEnd).format('DD/MM/YYYY')
                    : 'No date selected'}
                </Typography>
              </Box>
            </Box>
          </DialogContent>

          {/* Footer */}
          <DialogActions
            sx={{
              justifyContent: 'center',
              py: 1.5,
              borderTop: '1px solid #ececec',
              background: '#f9f9fc',
              gap: 2,
            }}
          >
            <Button
              variant='outlined'
              onClick={() => {
                onChange({ ...values, probationStart: '', probationEnd: '' });
                setOpenDialog(false);
              }}
              sx={{
                textTransform: 'none',
                fontSize: '0.9rem',
                minWidth: 90,
                height: 36,
                borderRadius: 2,
                borderColor: '#aaa',
                color: '#222',
                px: 2,
                fontWeight: 500,
                backgroundColor: '#fff',
                '&:hover': {
                  borderColor: '#333',
                  backgroundColor: '#f3f3fa',
                },
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              onClick={() => setOpenDialog(false)}
              sx={{
                textTransform: 'none',
                fontSize: '0.9rem',
                minWidth: 90,
                height: 36,
                backgroundColor: '#18186a',
                borderRadius: 2,
                px: 2,
                fontWeight: 500,
                boxShadow: 'none',
                '&:hover': { backgroundColor: '#14113d' },
              }}
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }
);

const fieldStyle = {
  borderRadius: 1,
  '& .MuiInputBase-root': {
    backgroundColor: '#f5f5f5',
    height: 44,
    px: 1.2,
    fontSize: '0.85rem',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#1e1a55',
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.85rem',
    color: '#7c7c7cff',
  },
  '& .MuiFormHelperText-root': {
    mt: '4px',
    fontSize: '0.75rem',
    color: '#d32f2f',
  },
};

SalaryInfoForm.displayName = 'SalaryInfoForm';

export default SalaryInfoForm;
