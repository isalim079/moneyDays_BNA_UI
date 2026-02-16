export const MINT = {
  pale: '#BFEFEF',
  light: '#BADCAB',
  default: '#9DE7CA',
  medium: '#67DABF',
  dark: '#438C89',
} as const;

export type MintKey = keyof typeof MINT;
