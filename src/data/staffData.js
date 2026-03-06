// Mock staff database
export const STAFF_DB = {
  "PMS1": { name: "Manoj", role: "UI Designer", department: "Design" },
  "PMS2": { name: "Vijay", role: "React Developer", department: "Engineering" },
  "PMS3": { name: "Julee", role: "Backend Developer", department: "Engineering" },
  "PMS4": { name: "Melvin", role: "Flutter Developer", department: "Engineering" },
  "PMS5": { name: "Vishnu", role: "Flutter Developer", department: "Engineering" },
  "PMS6": { name: "Gana", role: "Backend Developer", department: "Engineering" },
  "PMS7": { name: "Veeru", role: "QA Engineer", department: "Quality Assurance" },

};

export function getStaff(id) {
  return STAFF_DB[id.toUpperCase()] || null;
}

export function saveSession(sessionData) {
  const sessions = JSON.parse(localStorage.getItem('staff_sessions') || '[]');
  sessions.push(sessionData);
  localStorage.setItem('staff_sessions', JSON.stringify(sessions));
}

export function getSessions() {
  return JSON.parse(localStorage.getItem('staff_sessions') || '[]');
}
