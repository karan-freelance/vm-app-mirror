export const calcBMI = values => {
  let kg = parseFloat(values.weight || 0);
  if (parseInt(values.weight_type) === 1) {
    // Pound → KG
    kg = kg * 0.453592;
  }

  // normalize height
  let cm = parseFloat(values.height || 0);
  if (parseInt(values.height_type) === 1) {
    // FT → CM (decimal allowed,e.g. 5.6)
    cm = cm * 30.48; // 1 ft ≈ 30.48 cm
  }

  if (kg && cm) {
    const bmi = (kg / (cm / 100) ** 2).toFixed(2);
    return bmi;
  } else {
    return '';
  }
};
