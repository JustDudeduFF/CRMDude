export const createToggleAll = (setter) => (e) => {
  const isChecked = e.target.checked;
  setter((prev) => {
    const updated = {};
    Object.keys(prev).forEach((key) => (updated[key] = isChecked));
    return updated;
  });
};

export const createIndividualChange = (setter) => (e) => {
  const { name, checked } = e.target;
  setter((prev) => ({ ...prev, [name]: checked }));
};
