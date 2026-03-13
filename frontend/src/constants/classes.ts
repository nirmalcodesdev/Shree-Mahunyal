// Central class configuration - Classes 1 to 12
export const CLASSES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

export const CLASS_OPTIONS = CLASSES.map(cls => ({
  value: cls,
  label: `Class ${cls}`
}));

export const SECTIONS = ['A', 'B', 'C', 'D'];

export const SECTION_OPTIONS = SECTIONS.map(sec => ({
  value: sec,
  label: `Section ${sec}`
}));

// Level groupings for organization
export const CLASS_LEVELS = {
  primary: ['1', '2', '3', '4', '5'],
  lower_secondary: ['6', '7', '8'],
  secondary: ['9', '10'],
  higher_secondary: ['11', '12']
};

export const getNextClass = (currentClass: string): string | null => {
  const currentIndex = CLASSES.indexOf(currentClass);
  if (currentIndex === -1 || currentIndex === CLASSES.length - 1) {
    return null; // Class 12 graduates
  }
  return CLASSES[currentIndex + 1];
};

export const isGraduatingClass = (cls: string): boolean => {
  return cls === '12';
};
