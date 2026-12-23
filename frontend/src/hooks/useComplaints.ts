import { useContext } from 'react';
import {
  ComplaintsContext,
  type ComplaintsContextValue,
} from '../context/complaints-context';

export function useComplaints(): ComplaintsContextValue {
  const context = useContext(ComplaintsContext);
  if (!context) {
    throw new Error('useComplaints must be used within a ComplaintsProvider');
  }
  return context;
}
