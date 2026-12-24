export type CivilStatus = 'Single' | 'Married' | 'Widowed' | 'Separated';

export interface Resident {
  id: string;
  dateRegistered: string;
  fullName: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  nationality: string;
  phoneNumber: string;
  email: string;
  password?: string;
  houseLot: string;
  barangay: string;
  civilStatus: CivilStatus;
}
