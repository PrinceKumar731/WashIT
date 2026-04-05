const STORAGE_KEY = "washit_admin_selected_student_id";

export const getSelectedStudentId = () => localStorage.getItem(STORAGE_KEY) || "";

export const setSelectedStudentId = (studentId) => {
  if (studentId) {
    localStorage.setItem(STORAGE_KEY, studentId);
  }
};

export const clearSelectedStudentId = () => {
  localStorage.removeItem(STORAGE_KEY);
};
