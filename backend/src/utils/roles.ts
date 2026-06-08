export const ROLES = {
  SUPER_ADMIN: "Super Admin",
  HOSPITAL_ADMIN: "Hospital Admin",
  DOCTOR: "Doctor",
  NURSE: "Nurse",
  RECEPTIONIST: "Receptionist",
  PHARMACIST: "Pharmacist",
  LAB_TECH: "Lab Technician",
  ACCOUNTANT: "Accountant",
  EXTERNAL_PHARMACY: "External Pharmacy",
  PATIENT: "Patient",
} as const;

type RoleName = keyof typeof ROLES;

export type { RoleName };
