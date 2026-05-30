function getTodayDateString() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

async function displayMetrics() {
  const todayKey = getTodayDateString();
  
  // Universal browser API selector shim
  const api = typeof browser !== 'undefined' ? browser : chrome;

  try {
    const data = await api.storage.local.get(todayKey);
    const dayData = data[todayKey] || { youtubeSeconds: 0 };

    const totalMinutes = (dayData.youtubeSeconds / 60).toFixed(1);
    document.getElementById('time-value').textContent = totalMinutes;
  } catch (err) {
    console.error("Nopamine popup universal layout load error:", err);
  }
}

document.addEventListener('DOMContentLoaded', displayMetrics);