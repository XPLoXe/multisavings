export default defineAppConfig({
  site: {
    appId: 'multisavings',
    cyberpunk: false,
    bugReportUrl: 'https://github.com/XPLoXe/multisavings/issues/new'
  },
  // Draw the shared navbar's Lucide icons with the pixel-art set.
  // Names need dashes: 'lucide:house' is silently ignored.
  icon: {
    aliases: {
      'lucide-house': 'pixelarticons-home',
      'lucide-wallet': 'pixelarticons-wallet',
      'lucide-piggy-bank': 'pixelarticons-coin',
      'lucide-bug': 'pixelarticons-bug',
      'lucide-sun': 'pixelarticons-sun',
      'lucide-moon': 'pixelarticons-moon',
      'lucide-menu': 'pixelarticons-menu',
      'lucide-x': 'pixelarticons-close',
      'lucide-log-in': 'pixelarticons-login',
      'lucide-log-out': 'pixelarticons-logout',
      'lucide-loader-circle': 'pixelarticons-loader'
    }
  },
  ui: {
    colors: { primary: 'neutral' },
    // Solid background, so the navbar matches the page exactly.
    header: { slots: { root: 'ale-header bg-default backdrop-blur-none' } }
  }
})
