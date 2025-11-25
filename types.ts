

export enum Gender {
  Male = 'male',
  Female = 'female',
}

export enum ActivityLevel {
  Sedentary = 1.2,
  LightlyActive = 1.375,
  ModeratelyActive = 1.55,
  VeryActive = 1.725,
  ExtraActive = 1.9,
}

export interface PatientData {
  patientName: string; // Nome do Paciente
  gender: Gender;
  age: number;
  weight: number; // kg
  height: number; // cm
  activityLevel: ActivityLevel;
  dietCalories: number; // kcal
  comorbidities: string[]; // Lista de IDs das comorbidades
}

export interface WeeklyProjection {
  week: number;
  weight: number;
  weightLoss: number;
}

export interface SimulationResult {
  bmr: number; // Taxa Metabólica Basal
  tdee: number; // Gasto Energético Total (GET)
  dailyDeficit: number;
  weeklyLossRate: number;
  projections: WeeklyProjection[];
}