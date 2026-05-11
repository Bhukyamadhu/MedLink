export const resourceLabels = {
  icu_beds: 'ICU beds',
  oxygen: 'Oxygen cylinders',
  ventilators: 'Ventilators',
  blood_units: 'Blood units',
};

export const resourceTypes = Object.keys(resourceLabels);

export function sumResources(resources = {}) {
  return resourceTypes.reduce((total, key) => total + Number(resources[key] || 0), 0);
}
