import type { LogEntry } from '../types'
import dayjs from './dayjs'

export function readJsonByLine(file: File): Promise<LogEntry[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    const logEntries: LogEntry[] = []

    reader.onload = event => {
      const text = event.target?.result as string
      const lines = text.split('\n')

      let lineIndex = 0
      for (const line of lines) {
        try {
          const trimmed = line.trim()
          if (!trimmed) {
            lineIndex += 1
            continue
          }
          const json = JSON.parse(trimmed)
          logEntries.push({
            id: `${file.name}:${lineIndex}`,
            event_id: json.event_id,
            time: json.time,
            logmsg: json.logmsg,
          })
        } catch (e) {
          // Skip lines that are not valid JSON
        }
        lineIndex += 1
      }
      resolve(logEntries)
    }

    reader.onerror = error => {
      reject(error)
    }

    reader.readAsText(file)
  })
}

export function formatTime(time: string): string {
  return dayjs(time).tz('Asia/Tokyo').format('YYYY-MM-DD HH:mm:ss')
}
