/// <reference types="jest" />
import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '../../theme/ThemeContext';
import { PassportHeader } from '../passport/PassportHeader';

jest.mock('../passport/PassportMiniMap', () => ({ PassportMiniMap: () => null }));

const ctx = (over: object = {}): any => ({
  countries: [],
  currentLang: 'tr',
  flagIso: null,
  handleShare: jest.fn(),
  locationInfo: { flag: '', text: 'Türkiye' },
  openAccount: jest.fn(),
  profile: { name: 'Deniz Yol', avatarInitials: 'DY' },
  setIsEditProfileOpen: jest.fn(),
  stats: { countries: 7, continents: 2, trips: 8, days: 0, farthestKm: null, percent: 3.6 },
  t: { sharePassport: 'Paylaş' },
  ...over,
});

describe('PassportHeader', () => {
  it('shows the name, the numbers and the next level', async () => {
    const view = await render(<ThemeProvider><PassportHeader ctx={ctx()} /></ThemeProvider>);
    expect(view.getByText('Deniz Yol')).toBeTruthy();
    expect(view.getByText('%3,6')).toBeTruthy();
    expect(view.getByText('Gezgin')).toBeTruthy();
    expect(view.getByText('Kaşif için 1 ülke daha')).toBeTruthy();
  });

  it('opens the profile editor from the avatar', async () => {
    const c = ctx();
    const view = await render(<ThemeProvider><PassportHeader ctx={c} /></ThemeProvider>);
    await fireEvent.press(view.getByLabelText('Profili Düzenle'));
    expect(c.setIsEditProfileOpen).toHaveBeenCalledWith(true);
  });
});
