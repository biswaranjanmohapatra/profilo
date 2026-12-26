const long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const number = new Intl.NumberFormat('en-GB');

export const formatDate = (iso) => long.format(new Date(iso));
export const formatShortDate = (iso) => short.format(new Date(iso));
export const formatNumber = (n) => number.format(n);

const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const monthAndYear = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

export const formatMonth = (iso, withYear) => (withYear ? monthAndYear : month).format(new Date(iso));
export const formatTime = (ms) => time.format(new Date(ms));
