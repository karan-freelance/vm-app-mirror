export default function getProfileLabels(softwareType) {
  const defaultLabels = {
    PageName: 'Clinic Profile',
    nameLabel: 'Name',
    tradeNameLabel: 'Trade Name',
    nameError: 'Name is required',
    tradeNameError: 'Trade Name is required',
  };

  switch (softwareType) {
    case 1:
      return {
        PageName: 'Clinic Profile',
        nameLabel: 'Doctor Name',
        tradeNameLabel: 'Clinic Name',
        nameError: 'Doctor Name is required',
        tradeNameError: 'Clinic Name is required',
      };
    case 2:
      return {
        PageName: 'Hospital Profile',
        nameLabel: 'Primary Doctor Name',
        tradeNameLabel: 'Hospital Name',
        nameError: 'Primary Doctor Name is required',
        tradeNameError: 'Hospital Name is required',
      };
    case 3:
      return {
        PageName: 'Hospital Profile',
        nameLabel: 'Primary Doctor Name',
        tradeNameLabel: 'Brand Name',
        nameError: 'Primary Doctor Name is required',
        tradeNameError: 'Brand Name is required',
      };
    case 4:
      return {
        PageName: 'College/Institution Profile',
        nameLabel: 'Admin/Principal Name',
        tradeNameLabel: 'College/Institution Name',
        nameError: 'Admin/Principal Name is required',
        tradeNameError: 'College/Institution Name is required',
      };
    case 5:
      return {
        PageName: 'Resort Profile',
        nameLabel: 'Admin/Owner Name',
        tradeNameLabel: 'Resort Name',
        nameError: 'Admin/Owner Name is required',
        tradeNameError: 'Resort Name is required',
      };
    case 6:
      return {
        PageName: 'Therapist Center Profile',
        nameLabel: 'Therapist/Doctor Name',
        tradeNameLabel: 'Center Name',
        nameError: 'Therapist/Doctor Name is required',
        tradeNameError: 'Center Name is required',
      };
    default:
      return defaultLabels;
  }
}
