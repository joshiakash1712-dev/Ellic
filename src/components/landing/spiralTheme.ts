export interface SpiralSimulatorPalette {
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  chromeBg: string;
  chromeBorder: string;
  headerTitle: string;
  mutedText: string;
  bodyText: string;
  headingText: string;
  listText: string;
  accentText: string;
  accentStrong: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  insetBg: string;
  insetBorder: string;
  rowBg: string;
  rowBorder: string;
  calloutBg: string;
  calloutBorder: string;
  secondaryBtnBg: string;
  secondaryBtnHoverBg: string;
  secondaryBtnBorder: string;
  secondaryBtnText: string;
  emeraldText: string;
  emeraldBg: string;
  emeraldBorder: string;
  amberText: string;
  amberBg: string;
  amberBorder: string;
  roseText: string;
}

export function getSpiralSimulatorPalette(isDark: boolean, isActive: boolean): SpiralSimulatorPalette {
  if (isDark) {
    return {
      cardBg: isActive ? '#0c0d0e' : '#090a0c',
      cardBorder: isActive ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.08)',
      cardShadow: isActive
        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 18px 40px -16px rgba(0, 0, 0, 0.7)'
        : '0 6px 18px -10px rgba(0, 0, 0, 0.45)',
      chromeBg: 'rgba(17, 17, 19, 0.85)',
      chromeBorder: 'rgba(255, 255, 255, 0.08)',
      headerTitle: '#FAFAFA',
      mutedText: '#A1A1AA',
      bodyText: '#D4D4D8',
      headingText: '#FFFFFF',
      listText: '#F4F4F5',
      accentText: '#E4E4E7',
      accentStrong: '#E7E7E7',
      badgeBg: 'rgba(255, 255, 255, 0.07)',
      badgeBorder: 'rgba(255, 255, 255, 0.16)',
      badgeText: '#F4F4F5',
      insetBg: '#07080a',
      insetBorder: 'rgba(255, 255, 255, 0.08)',
      rowBg: '#0c0d0e',
      rowBorder: 'rgba(255, 255, 255, 0.07)',
      calloutBg: 'rgba(255, 255, 255, 0.04)',
      calloutBorder: 'rgba(255, 255, 255, 0.1)',
      secondaryBtnBg: '#111113',
      secondaryBtnHoverBg: '#1a1a1d',
      secondaryBtnBorder: 'rgba(255, 255, 255, 0.12)',
      secondaryBtnText: '#FAFAFA',
      emeraldText: '#E4E4E7',
      emeraldBg: 'rgba(255, 255, 255, 0.08)',
      emeraldBorder: 'rgba(255, 255, 255, 0.16)',
      amberText: '#D4D4D8',
      amberBg: 'rgba(255, 255, 255, 0.06)',
      amberBorder: 'rgba(255, 255, 255, 0.14)',
      roseText: '#A1A1AA',
    };
  }

  return {
    cardBg: isActive ? '#FFFFFF' : '#F8FAFC',
    cardBorder: isActive ? '#CBD5E1' : '#E2E8F0',
    cardShadow: isActive
      ? '0 10px 28px -12px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)'
      : '0 4px 12px -8px rgba(15, 23, 42, 0.04)',
    chromeBg: '#F8FAFC',
    chromeBorder: '#CBD5E1',
    headerTitle: '#0F172A',
    mutedText: '#475569',
    bodyText: '#334155',
    headingText: '#0F172A',
    listText: '#1E293B',
    accentText: '#1D4ED8',
    accentStrong: '#2563EB',
    badgeBg: '#EFF6FF',
    badgeBorder: '#BFDBFE',
    badgeText: '#1D4ED8',
    insetBg: '#F8FAFC',
    insetBorder: '#E2E8F0',
    rowBg: '#FFFFFF',
    rowBorder: '#E2E8F0',
    calloutBg: '#EFF6FF',
    calloutBorder: '#BFDBFE',
    secondaryBtnBg: '#FFFFFF',
    secondaryBtnHoverBg: '#F8FAFC',
    secondaryBtnBorder: '#CBD5E1',
    secondaryBtnText: '#1E293B',
    emeraldText: '#047857',
    emeraldBg: '#ECFDF5',
    emeraldBorder: '#A7F3D0',
    amberText: '#B45309',
    amberBg: '#FFFBEB',
    amberBorder: '#FCD34D',
    roseText: '#E11D48',
  };
}
