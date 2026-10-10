  export type Medication = {
  id: string;
  time: string;
  patient: string;
  name: string;
  dosage: string;
  status: 'confirmed' | 'pending';
};

export type Appointment = {
  id: string;
  patient: string;
  doctorSpecialty: string;
  day: number;
  month: string;
  time: string;
};
        