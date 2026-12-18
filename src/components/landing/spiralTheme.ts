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
      cardBg: isActive ? '#0E1726' : '#09111E',
      cardBorder: isActive ? 'rgba(148, 163, 184, 0.24)' : 'rgba(148, 163, 184, 0.14)',
      cardShadow: isActive
        ? '0 14px 32px -12px rgba(0, 0, 0, 0.5)'
        : '0 6px 18px -10px rgba(0, 0, 0, 0.36)',
      chromeBg: 'rgba(7, 11, 20, 0.72)',
      chromeBorder: 'rgba(148, 163, 184, 0.16)',
      headerTitle: '#E2E8F0',
      mutedText: '#94A3B8',
      bodyText: '#CBD5E1',
      headingText: '#FFFFFF',
      listText: '#E2E8F0',
      accentText: '#7DD3FC',
      accentStrong: '#38BDF8',
      badgeBg: 'rgba(37, 99, 235, 0.14)',
      badgeBorder: 'rgba(56, 189, 248, 0.28)',
      badgeText: '#7DD3FC',
      insetBg: '#070B14',
      insetBorder: 'rgba(148, 163, 184, 0.16)',
      rowBg: '#0E1726',
      rowBorder: 'rgba(148, 163, 184, 0.14)',
      calloutBg: 'rgba(37, 99, 235, 0.08)',
      calloutBorder: 'rgba(56, 189, 248, 0.2)',
      secondaryBtnBg: '#070B14',
      secondaryBtnHoverBg: '#0E1726',
      secondaryBtnBorder: 'rgba(148, 163, 184, 0.24)',
      secondaryBtnText: '#E2E8F0',
      emeraldText: '#34D399',
      emeraldBg: 'rgba(16, 185, 129, 0.14)',
      emeraldBorder: 'rgba(52, 211, 153, 0.28)',
      amberText: '#FBBF24',
      amberBg: 'rgba(245, 158, 11, 0.14)',
      amberBorder: 'rgba(251, 191, 36, 0.28)',
      roseText: '#FB7185',
    };
  }

  return {
    cardBg: isActive ? '#FFFFFF' : '#F8FAFC',
    cardBorder: isActive ? '#E2E8F0' : '#E2E8F0',
    cardShadow: isActive
      ? '0 10px 28px -12px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)'
      : '0 4px 12px -8px rgba(15, 23, 42, 0.04)',
    chromeBg: '#F8FAFC',
    chromeBorder: '#E2E8F0',
    headerTitle: '#0F172A',
    mutedText: '#64748B',
    bodyText: '#475569',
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
