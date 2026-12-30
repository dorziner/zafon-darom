module.exports = {
  expo: {
    name: 'מצפון לדרום', slug: 'zafon-darom', version: '1.2.0', orientation: 'portrait',
    icon: './assets/icon.png', userInterfaceStyle: 'light', backgroundColor: '#0d2e38',
    android: {
      package: 'com.zafondarom.app', versionCode: Number(process.env.BUILD_NUMBER || 1), allowBackup: false,
      adaptiveIcon: { foregroundImage: './assets/icon.png', backgroundColor: '#0d2e38' },
      blockedPermissions: ['android.permission.SYSTEM_ALERT_WINDOW'],
    },
    plugins: [
      ['expo-localization', { supportsRTL: false }], // the layout places right and left by itself
      ['expo-image-picker', { cameraPermission: 'כדי לצלם תמונה לצד השני', microphonePermission: 'כדי להקליט הודעה קולית לצד השני' }],
      ['expo-notifications', { color: '#f2545b' }],
      ['expo-audio', { microphonePermission: 'כדי להקליט הודעה קולית לצד השני', enableBackgroundPlayback: false }],
      'expo-background-task', 'expo-font', '@react-native-community/datetimepicker',
      ['react-native-android-widget', { widgets: [{
        name: 'Photo', label: 'התמונה האחרונה', description: 'התמונה האחרונה מהצד השני',
        minWidth: '110dp', minHeight: '110dp', targetCellWidth: 3, targetCellHeight: 3,
        resizeMode: 'horizontal|vertical', updatePeriodMillis: 1800000 }] }],
    ],
  },
};
