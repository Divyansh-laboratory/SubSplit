// SubSplit iCalendar (.ics) Generator Utility
// Generates standard RFC 5545 iCalendar files for 1-click subscription renewal synchronization

/**
 * Robustly parses a vault's renewal date or computes it from fallback daysLeft.
 * Supports ISO 'YYYY-MM-DD' strings, timestamp strings, or Date objects without timezone skew.
 */
export function getVaultRenewalDate(vault) {
  if (vault?.renewalDate) {
    if (typeof vault.renewalDate === 'string' && vault.renewalDate.includes('-')) {
      const parts = vault.renewalDate.split('T')[0].split('-');
      if (parts.length === 3) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    }
    const parsed = new Date(vault.renewalDate);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  const now = new Date();
  const daysLeft = vault?.daysLeft !== undefined ? vault.daysLeft : 4;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysLeft);
}

/**
 * Calculates unified, synchronized renewal days left and status text based on vault.renewalDate
 * so Dashboard, Calendar, Ledger, and Cards always display identical renewal data.
 */
export function calculateVaultDaysLeft(vault) {
  const renDate = getVaultRenewalDate(vault);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const renDay = new Date(renDate.getFullYear(), renDate.getMonth(), renDate.getDate());
  
  const diffTime = renDay.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  let text = '';
  if (diffDays < 0) {
    text = `Overdue (${Math.abs(diffDays)}d)`;
  } else if (diffDays === 0) {
    text = 'Due today';
  } else if (diffDays === 1) {
    text = 'Due tmrw';
  } else {
    text = `${diffDays}d left`;
  }

  const isWarning = diffDays <= 1;

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  const formattedDate = `${monthNames[renDate.getMonth()]} ${renDate.getDate()}, ${renDate.getFullYear()}`;

  return {
    daysLeft: diffDays,
    daysLeftText: text,
    isWarning,
    renewalDateObj: renDate,
    formattedDate
  };
}

export function generateSubscriptionIcs(vault) {
  const now = new Date();
  const renewalDate = getVaultRenewalDate(vault);
  const isAnnual = vault.billingCycle === 'annual' || vault.period === 'year';
  const rrule = isAnnual ? 'RRULE:FREQ=YEARLY' : 'RRULE:FREQ=MONTHLY';
  
  const formatDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SubSplit Technologies//Subscription Renewal Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:subsplit-${vault.id}-${renewalDate.getTime()}@subsplit.app`,
    `DTSTAMP:${formatDate(now)}`,
    `DTSTART:${formatDate(renewalDate)}`,
    `DTEND:${formatDate(new Date(renewalDate.getTime() + 60 * 60 * 1000))}`,
    rrule,
    `SUMMARY:SubSplit Renewal: ${vault.name}`,
    `DESCRIPTION:Shared subscription expense renewal for ${vault.name} (Total: ₹${vault.totalCost || 0}, Grace Period: ${vault.grace_period_days ?? 2} days).\\n\\nManage vault on SubSplit: https://subsplit.app/`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Reminder: ${vault.name} renews tomorrow! Check SubSplit vault collection.`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  return icsContent;
}

export function downloadVaultIcs(vault) {
  if (!vault) return;
  const ics = generateSubscriptionIcs(vault);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${vault.id}-renewal.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadAllVaultsIcs(vaults = []) {
  if (!vaults || vaults.length === 0) return;
  const now = new Date();
  const formatDate = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const events = vaults.map(vault => {
    const renewalDate = getVaultRenewalDate(vault);
    const isAnnual = vault.billingCycle === 'annual' || vault.period === 'year';
    const rrule = isAnnual ? 'RRULE:FREQ=YEARLY' : 'RRULE:FREQ=MONTHLY';
    return [
      'BEGIN:VEVENT',
      `UID:subsplit-${vault.id}-${renewalDate.getTime()}@subsplit.app`,
      `DTSTAMP:${formatDate(now)}`,
      `DTSTART:${formatDate(renewalDate)}`,
      `DTEND:${formatDate(new Date(renewalDate.getTime() + 60 * 60 * 1000))}`,
      rrule,
      `SUMMARY:SubSplit Renewal: ${vault.name}`,
      `DESCRIPTION:Shared subscription expense renewal for ${vault.name} (Total: ₹${vault.totalCost || 0}).\\n\\nManage on SubSplit: https://subsplit.app/`,
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      `DESCRIPTION:Reminder: ${vault.name} renews tomorrow!`,
      'END:VALARM',
      'END:VEVENT'
    ].join('\r\n');
  });

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SubSplit Technologies//All Subscription Renewals//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `subsplit-all-subscriptions.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
