import { PatientData, Gender, SimulationResult, WeeklyProjection } from '../types';

export const calculateMetrics = (data: PatientData): SimulationResult => {
  const { gender, age, weight, height, activityLevel, dietCalories } = data;

  // Mifflin-St Jeor Equation
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  
  if (gender === Gender.Male) {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Total Daily Energy Expenditure (GET)
  const tdee = bmr * activityLevel;

  // Caloric Deficit
  const dailyDeficit = tdee - dietCalories;

  // Weight loss projection (7700 kcal approx 1kg fat)
  // If deficit is negative (surplus), they gain weight.
  const weeklyLossRate = (dailyDeficit * 7) / 7700;

  const projections: WeeklyProjection[] = [];
  let currentWeight = weight;

  for (let week = 0; week <= 12; week++) {
    projections.push({
      week,
      weight: parseFloat(currentWeight.toFixed(2)),
      weightLoss: parseFloat((weight - currentWeight).toFixed(2))
    });
    
    // Apply loss for next week
    currentWeight -= weeklyLossRate;
  }

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    dailyDeficit: Math.round(dailyDeficit),
    weeklyLossRate: parseFloat(weeklyLossRate.toFixed(2)),
    projections,
  };
};