import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind CSS classes
 * @param inputs - Class values to merge
 * @returns Merged class string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a wallet address for display
 * @param address - Wallet address
 * @param length - Number of characters to show at start and end
 * @returns Formatted address
 */
export function formatAddress(address: string, length = 4): string {
  if (!address) return '';
  return `${address.slice(0, length)}...${address.slice(-length)}`;
}

/**
 * Format a number as ETH with specified decimals
 * @param value - Number to format
 * @param decimals - Number of decimal places
 * @returns Formatted ETH string
 */
export function formatEth(value: number, decimals = 4): string {
  return `${value.toFixed(decimals)} ETH`;
}

/**
 * Format a date for display
 * @param date - Date string or Date object
 * @returns Formatted date string
 */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a timestamp for display
 * @param date - Date string or Date object
 * @returns Formatted timestamp string
 */
export function formatTimestamp(date: string | Date): string {
  return new Date(date).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Truncate a string to a specified length
 * @param str - String to truncate
 * @param length - Maximum length
 * @returns Truncated string
 */
export function truncate(str: string, length = 50): string {
  if (!str) return '';
  return str.length > length ? `${str.slice(0, length)}...` : str;
}

