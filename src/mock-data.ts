// Datos de prueba para simular campos Baseline que aún no están en web-features
export interface MockBaselineData {
  since?: number;
  status?: 'high' | 'low' | 'experimental';
}

// ~50 features populares con años distribuidos 2023/2024/2025
export const mockBaselineData: Record<string, MockBaselineData> = {
  // === BASELINE 2023 ===
  'file-system-access': { since: 2023, status: 'high' },
  'eye-dropper': { since: 2023, status: 'high' },
  'css-container-queries': { since: 2023, status: 'high' },
  'css-cascade-layers': { since: 2023, status: 'high' },
  'css-subgrid': { since: 2023, status: 'high' },
  'css-color-mix': { since: 2023, status: 'high' },
  'css-has': { since: 2023, status: 'high' },
  'css-scrollbar-gutter': { since: 2023, status: 'high' },
  'css-overscroll-behavior': { since: 2023, status: 'high' },
  'css-content-visibility': { since: 2023, status: 'high' },
  'css-contain': { since: 2023, status: 'high' },
  'css-isolation': { since: 2023, status: 'high' },
  'css-mix-blend-mode': { since: 2023, status: 'high' },
  'css-backdrop-filter': { since: 2023, status: 'high' },
  'css-clip-path': { since: 2023, status: 'high' },
  'css-mask': { since: 2023, status: 'high' },
  'css-shape-outside': { since: 2023, status: 'high' },
  'css-shape-margin': { since: 2023, status: 'high' },
  'css-shape-image-threshold': { since: 2023, status: 'high' },

  // === BASELINE 2024 ===
  'idle-detection': { since: 2024, status: 'high' },
  'contact-picker': { since: 2024, status: 'high' },
  'web-share': { since: 2024, status: 'high' },
  'web-serial': { since: 2024, status: 'high' },
  'web-hid': { since: 2024, status: 'high' },
  'web-usb': { since: 2024, status: 'high' },
  'web-nfc': { since: 2024, status: 'high' },
  'web-bluetooth': { since: 2024, status: 'high' },
  'web-midi': { since: 2024, status: 'high' },
  'css-anchor-positioning': { since: 2024, status: 'high' },
  'css-scroll-driven-animations': { since: 2024, status: 'high' },
  'css-trigonometric-functions': { since: 2024, status: 'high' },
  'css-view-transitions': { since: 2024, status: 'high' },
  'css-scroll-timeline': { since: 2024, status: 'high' },
  'css-view-timeline': { since: 2024, status: 'high' },
  'css-animation-timeline': { since: 2024, status: 'high' },
  'css-scroll-snap': { since: 2024, status: 'high' },
  'css-scroll-margin': { since: 2024, status: 'high' },
  'css-scroll-padding': { since: 2024, status: 'high' },

  // === BASELINE 2025 ===
  'css-nesting': { since: 2025, status: 'high' },
  'css-cascade-layers-advanced': { since: 2025, status: 'high' },
  'css-anchor-positioning-advanced': { since: 2025, status: 'high' },
  'css-container-style': { since: 2025, status: 'high' },
  'css-container-name': { since: 2025, status: 'high' },
  'css-container-type': { since: 2025, status: 'high' },
  'css-logical-properties': { since: 2025, status: 'high' },
  'css-logical-values': { since: 2025, status: 'high' },
  'css-logical-operators': { since: 2025, status: 'high' },

  // === EXPERIMENTAL (sin fecha) ===
  'web-xr': { status: 'experimental' },
  'web-codecs': { status: 'experimental' },
  'web-assembly': { status: 'experimental' },
  'web-streams': { status: 'experimental' },
  'web-components': { status: 'experimental' },
  'web-workers': { status: 'experimental' },
  'web-sockets': { status: 'experimental' },
  'web-rtc': { status: 'experimental' },
  'web-push': { status: 'experimental' },
  'web-notifications': { status: 'experimental' },
  'web-manifest': { status: 'experimental' },
  'web-app-manifest': { status: 'experimental' },
  'web-authentication': { status: 'experimental' },
  'web-animations': { status: 'experimental' },
  'web-audio': { status: 'experimental' },
  'web-crypto': { status: 'experimental' },
  'web-database': { status: 'experimental' },
  'web-fonts': { status: 'experimental' },
  'web-gl': { status: 'experimental' },
  'web-gpu': { status: 'experimental' },
  'web-payment': { status: 'experimental' },
  'web-performance': { status: 'experimental' },
  'web-storage': { status: 'experimental' },
  'web-timing': { status: 'experimental' },
  'web-vtt': { status: 'experimental' }
};