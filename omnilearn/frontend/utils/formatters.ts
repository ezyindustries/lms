import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'

export const formatDate = (date: Date | string) => {
  return format(new Date(date), 'dd MMMM yyyy', { locale: id })
}

export const formatRelativeTime = (date: Date | string) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: id })
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  
  if (hours > 0) {
    return `${hours} jam ${mins > 0 ? `${mins} menit` : ''}`
  }
  return `${mins} menit`
}