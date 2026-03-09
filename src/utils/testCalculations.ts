import { calculateWorkedHours, formatHours } from './timeCalculations';

// Test pour vérifier les calculs
export const testCalculations = () => {
  console.log('=== Test des calculs ===');
  
  // Test 1: Journée normale 8h avec pause 1h
  const worked1 = calculateWorkedHours('09:00', '17:00', 60);
  console.log(`Test 1 - 9h à 17h avec 1h pause: ${formatHours(worked1)} (attendu: 7h00)`);
  
  // Test 2: Journée avec pause pointée
  const worked2 = calculateWorkedHours('09:00', '17:00', 0, '12:30', '13:30');
  console.log(`Test 2 - 9h à 17h avec pause 12:30-13:30: ${formatHours(worked2)} (attendu: 7h00)`);
  
  // Test 3: Journée sans pause
  const worked3 = calculateWorkedHours('09:00', '17:00', 0);
  console.log(`Test 3 - 9h à 17h sans pause: ${formatHours(worked3)} (attendu: 8h00)`);
  
  // Test 4: Demi-journée
  const worked4 = calculateWorkedHours('09:00', '12:00', 0);
  console.log(`Test 4 - 9h à 12h sans pause: ${formatHours(worked4)} (attendu: 3h00)`);
  
  return { worked1, worked2, worked3, worked4 };
};
