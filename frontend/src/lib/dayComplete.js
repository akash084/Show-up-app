// The daily celebration runs once per day. The day it last ran is kept in this browser.
const KEY = 'showup:day-complete'
const todayKey = () => new Date().toDateString()

export const celebratedToday = () => {
  try {
    return localStorage.getItem(KEY) === todayKey()
  } catch {
    return false
  }
}

export const markCelebratedToday = () => {
  try {
    localStorage.setItem(KEY, todayKey())
  } catch {
    // Storage unavailable: it can run again this session.
  }
}
