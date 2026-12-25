import type { LogEntry } from '../types'
import dayjs from './dayjs'

export async function readJsonByLine(file: File, fileIndex = 0): Promise<LogEntry[]> {
  const entries: LogEntry[] = []
  const lines = (await file.text()).split('\n')
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue
    try {
      const json = JSON.parse(line)
      if (typeof json?.logmsg !== 'string') continue
      entries.push({
        id: `${fileIndex}:${index}`,
        event_id: json.event_id,
        time: json.time,
        logmsg: json.logmsg,
      })
    } catch {
      // Ignore malformed lines so the rest of the file stays readable.
    }
  }
  return entries
}

export function formatTime(time: string): string {
  if (!time || !dayjs(time).isValid()) return '—'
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
  return input.split(/[，,\s]+/).filter(Boolean)
}

export function parseIps(input: string): string {
  if (!input.trim()) return ''
  const ipRegex = /(?<!\d)(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?!\d)/g
  const ips = input.match(ipRegex) ?? []
  return ips.join(',')
}
