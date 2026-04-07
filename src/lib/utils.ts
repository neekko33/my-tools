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

export function ipCheck(ipList: string[]): boolean {
  if (ipList.length === 0) return true
  for (const ip of ipList) {
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
      return false
    }
    const octets = ip.split('.').map(Number)
    if (octets.some(octet => octet < 0 || octet > 255)) {
      return false
    }
  }
  return true
}

export function getIpList(input: string): string[] {
  if (!input.trim()) return []
  return input.split(',').map(ip => ip.trim())
}

export function parseIps(input: string): string {
  if (!input.trim()) return ''
  const ipRegex = /(?<!\d)(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?!\d)/g
  const ips = input.match(ipRegex) ?? []
  return ips.join(',')
}
