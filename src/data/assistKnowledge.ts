export type DeviceCategory =
  | 'phone'
  | 'laptop'
  | 'computer'
  | 'tablet'
  | 'printer'
  | 'router'
  | 'other'

export type KnowledgeEntry = {
  id: string
  device: DeviceCategory
  issue: string
  keywords: string[]
  quickChecks: string[]
  steps: string[]
  safety?: string[]
  escalate?: string[]
}

export const knowledgeBase: KnowledgeEntry[] = [
  {
    id: 'phone-no-power',
    device: 'phone',
    issue: 'Phone will not turn on',
    keywords: ['phone', 'iphone', 'android', 'won\'t turn on', 'no power', 'dead', 'black screen'],
    quickChecks: [
      'Connect to a known-good charger for 20-30 minutes.',
      'Try a different cable and wall adapter.',
      'Hold the power button for 15 seconds (or power + volume down on many phones).',
    ],
    steps: [
      'Inspect the charging port for lint or debris and clean gently with a wooden toothpick.',
      'Try a different power outlet and a certified cable.',
      'If you see a battery icon, leave it charging for 30 more minutes.',
      'For iPhone: press volume up, volume down, then hold side button until Apple logo.',
      'For Android: hold power + volume down for 10-20 seconds to force restart.',
    ],
    safety: ['Avoid metal tools in the charging port.'],
    escalate: ['If the phone gets hot, swells, or the port is damaged, stop and bring it in.'],
  },
  {
    id: 'phone-screen',
    device: 'phone',
    issue: 'Cracked or unresponsive screen',
    keywords: ['phone', 'screen', 'cracked', 'touch', 'unresponsive', 'ghost touch'],
    quickChecks: [
      'Remove any screen protector and clean the glass.',
      'Restart the phone to clear stuck touch input.',
    ],
    steps: [
      'Check for areas that do not register touch.',
      'Back up data immediately if the screen is unstable.',
      'If touch is partial, enable accessibility or voice controls for backup.',
      'Schedule a screen replacement if cracks reach the edges or display flickers.',
    ],
    safety: ['Handle broken glass carefully and avoid pressure on the panel.'],
  },
  {
    id: 'laptop-no-boot',
    device: 'laptop',
    issue: 'Laptop not booting',
    keywords: ['laptop', 'not booting', 'no boot', 'black screen', 'power on'],
    quickChecks: [
      'Disconnect all peripherals and try again.',
      'Check for any charging or power LEDs.',
    ],
    steps: [
      'Hold the power button for 15 seconds, then restart.',
      'Try a different charger if battery light is off.',
      'Connect to an external monitor to test the display.',
      'If you see a logo but no OS, run startup repair from recovery media.',
    ],
    escalate: ['If there are no lights or signs of power, inspect the charger or DC jack.'],
  },
  {
    id: 'laptop-slow',
    device: 'laptop',
    issue: 'Laptop running slow',
    keywords: ['laptop', 'slow', 'lag', 'freezing', 'stuck'],
    quickChecks: [
      'Restart the laptop to clear temporary issues.',
      'Check if storage is nearly full.',
    ],
    steps: [
      'Open Task Manager and close heavy apps.',
      'Disable unnecessary startup apps.',
      'Run a malware scan.',
      'If using an HDD, consider upgrading to an SSD.',
    ],
  },
  {
    id: 'computer-no-display',
    device: 'computer',
    issue: 'Desktop has power but no display',
    keywords: ['desktop', 'computer', 'no display', 'black screen', 'monitor'],
    quickChecks: [
      'Verify the monitor is powered and on the correct input.',
      'Check the video cable connection.',
    ],
    steps: [
      'Try a different HDMI/DisplayPort cable.',
      'Reseat the graphics card if applicable.',
      'Try the motherboard video output if you have integrated graphics.',
      'Listen for beep codes or check motherboard diagnostic LEDs.',
    ],
  },
  {
    id: 'tablet-battery',
    device: 'tablet',
    issue: 'Tablet battery drains fast',
    keywords: ['tablet', 'battery', 'drains', 'dies', 'fast'],
    quickChecks: [
      'Lower screen brightness and close background apps.',
      'Check for updates that improve battery life.',
    ],
    steps: [
      'Review battery usage to identify heavy apps.',
      'Disable Bluetooth/GPS when not needed.',
      'If the tablet is older, a battery replacement may be required.',
    ],
  },
  {
    id: 'printer-no-print',
    device: 'printer',
    issue: 'Printer not printing',
    keywords: ['printer', 'not printing', 'offline', 'queue'],
    quickChecks: [
      'Check paper and ink/toner levels.',
      'Clear the print queue and restart the printer.',
    ],
    steps: [
      'Reconnect Wi-Fi or USB connection.',
      'Run the printer\'s built-in test page.',
      'Reinstall the printer driver if jobs keep failing.',
    ],
  },
  {
    id: 'router-no-internet',
    device: 'router',
    issue: 'Wi-Fi connected but no internet',
    keywords: ['router', 'wifi', 'no internet', 'connected but'],
    quickChecks: [
      'Power cycle the router and modem for 30 seconds.',
      'Check if other devices have internet.',
    ],
    steps: [
      'Confirm the WAN cable is connected to the modem.',
      'Log in to the router and check WAN status.',
      'Contact your ISP if the modem shows no signal.',
    ],
  },
  {
    id: 'other-liquid-damage',
    device: 'other',
    issue: 'Liquid spill or water damage',
    keywords: ['water', 'liquid', 'spill', 'wet', 'damage'],
    quickChecks: [
      'Power off immediately and unplug.',
      'Remove the battery if possible.',
    ],
    steps: [
      'Do not apply heat or use a hair dryer.',
      'Blot with lint-free cloth and keep device off.',
      'Arrange professional inspection as soon as possible.',
    ],
    safety: ['Do not attempt to power on until fully dried.'],
  },
]

export const deviceLabels: Record<DeviceCategory, string> = {
  phone: 'Phone',
  laptop: 'Laptop',
  computer: 'Computer',
  tablet: 'Tablet',
  printer: 'Printer',
  router: 'Router',
  other: 'Other',
}
