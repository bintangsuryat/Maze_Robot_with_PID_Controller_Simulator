import { Language } from '../types/simulation';

export interface Translations {
  appName: string;
  navArena: string;
  navChart: string;
  navGuide: string;
  play: string;
  pause: string;
  step: string;
  reset: string;
  perturb: string;
  simSpeed: string;
  playbackSection: string;
  pidSection: string;
  pidPresetsLabel: string;
  kpName: string;
  kpHint: string;
  kiName: string;
  kiHint: string;
  kdName: string;
  kdHint: string;
  pidTermsLabel: string;
  motorSection: string;
  followSideLabel: string;
  leftWall: string;
  rightWall: string;
  setpointLabel: string;
  baseSpeedLabel: string;
  maxSpeedLabel: string;
  motorTrimLabel: string;
  sensorNoiseLabel: string;
  leftMotor: string;
  rightMotor: string;
  steeringStraight: string;
  steeringLeft: string;
  steeringRight: string;
  mazePresetLabel: string;
  presetGroupDefault: string;
  presetGroupCustom: string;
  customNamePlaceholder: string;
  saveCustomMaze: string;
  savedNotice: string;
  deleteCustomMaze: string;
  modeSimulate: string;
  modeEdit: string;
  toolDraw: string;
  toolErase: string;
  toolSpawn: string;
  rotateSpawn: string;
  clearInterior: string;
  restorePreset: string;
  layerLidar: string;
  layerTrail: string;
  layerVectors: string;
  editorHint: string;
  spawnHint: string;
  lidarReadout: string;
  wallDistLabel: string;
  frontClearanceLabel: string;
  simTimeLabel: string;
  chartTitle: string;
  chartSubtitle: string;
  currentError: string;
  maeError: string;
  peakError: string;
  controlStatus: string;
  statusIdle: string;
  statusNominal: string;
  statusOscillating: string;
  statusCornering: string;
  statusCollided: string;
  channelError: string;
  channelP: string;
  channelI: string;
  channelD: string;
  clearChart: string;
  noChartData: string;
  guideTitle: string;
  guideClose: string;
  guideEquationLabel: string;
  guideIntro: string;
  guideKpDesc: string;
  guideKiDesc: string;
  guideKdDesc: string;
  guideLidarTitle: string;
  guideLidarDesc: string;
  guideMotorTitle: string;
  guideMotorDesc: string;
  speedSlow: string;
  speedMedium: string;
  speedFast: string;
  on: string;
  off: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  id: {
    appName: 'PID Maze - Bean Robotics Lab',
    navArena: 'Arena Labirin',
    navChart: 'Grafik Error',
    navGuide: 'Rumus PID',
    play: 'Mulai',
    pause: 'Jeda',
    step: 'Langkah',
    reset: 'Reset',
    perturb: 'Beri Gangguan',
    simSpeed: 'Kecepatan Simulasi',
    playbackSection: 'Kontrol Simulasi',
    pidSection: 'Penyetelan Parameter PID',
    pidPresetsLabel: 'Preset Karakter',
    kpName: 'Kp · Proporsional',
    kpHint: 'Kekuatan koreksi langsung terhadap error jarak saat ini',
    kiName: 'Ki · Integral',
    kiHint: 'Menghilangkan sisa error menetap (steady-state offset)',
    kdName: 'Kd · Derivatif',
    kdHint: 'Meredam osilasi dengan merespons laju perubahan error',
    pidTermsLabel: 'Kontribusi Sinyal PID',
    motorSection: 'Kontrol Motor & Target Dinding',
    followSideLabel: 'Dinding Acuan',
    leftWall: 'Dinding Kiri',
    rightWall: 'Dinding Kanan',
    setpointLabel: 'Target Jarak Dinding (Setpoint)',
    baseSpeedLabel: 'Kecepatan Dasar Motor',
    maxSpeedLabel: 'Batas Kecepatan Maks',
    motorTrimLabel: 'Bias / Drift Motor',
    sensorNoiseLabel: 'Derau Sensor LiDAR',
    leftMotor: 'Motor Kiri',
    rightMotor: 'Motor Kanan',
    steeringStraight: 'Lurus Seimbang',
    steeringLeft: 'Koreksi Belok Kiri',
    steeringRight: 'Koreksi Belok Kanan',
    mazePresetLabel: 'Labirin',
    presetGroupDefault: 'Preset Bawaan',
    presetGroupCustom: 'Labirin Kustom Tersimpan',
    customNamePlaceholder: 'Nama labirin kustom...',
    saveCustomMaze: 'Simpan Labirin',
    savedNotice: 'Tersimpan',
    deleteCustomMaze: 'Hapus Kustom',
    modeSimulate: 'Simulasi',
    modeEdit: 'Editor Dinding',
    toolDraw: 'Gambar Dinding',
    toolErase: 'Hapus Dinding',
    toolSpawn: 'Posisi Robot',
    rotateSpawn: 'Putar +45°',
    clearInterior: 'Kosongkan Isi',
    restorePreset: 'Reset Labirin',
    layerLidar: 'LiDAR 180°',
    layerTrail: 'Jejak',
    layerVectors: 'Vektor Jarak',
    editorHint: 'Klik dan seret pada kanvas untuk menggambar atau menghapus blok dinding (batas luar terkunci).',
    spawnHint: 'Klik sel koridor kosong untuk memindahkan titik awal robot.',
    lidarReadout: 'Pemindai LiDAR 180° (61 sinar)',
    wallDistLabel: 'Jarak Dinding',
    frontClearanceLabel: 'Jarak Depan',
    simTimeLabel: 'Waktu Sim',
    chartTitle: 'Grafik Error Real-Time e(t)',
    chartSubtitle: 'Selisih Setpoint dikurangi jarak terukur LiDAR (jendela 15 detik)',
    currentError: 'Error Saat Ini',
    maeError: 'Rata-rata |Error|',
    peakError: 'Puncak |Error|',
    controlStatus: 'Status Kendali',
    statusIdle: 'Siap Dijalankan',
    statusNominal: 'Stabil Mengikuti',
    statusOscillating: 'Terdeteksi Osilasi',
    statusCornering: 'Manuver Tikungan',
    statusCollided: 'Kontak Dinding',
    channelError: 'Error e(t)',
    channelP: 'Suku P',
    channelI: 'Suku I',
    channelD: 'Suku D',
    clearChart: 'Bersihkan Grafik',
    noChartData: 'Tekan Mulai untuk merekam kurva error real-time.',
    guideTitle: 'Referensi Kendali PID & LiDAR 180°',
    guideClose: 'Tutup',
    guideEquationLabel: 'Persamaan Kontroler PID Waktu-Diskrit',
    guideIntro:
      'Error e(t) dihitung sebagai selisih antara Setpoint jarak target dan jarak tegak lurus dinding yang diukur oleh sinar samping pemindai LiDAR 180°.',
    guideKpDesc:
      'Menaikkan Kp mempercepat robot kembali ke jalur target, namun nilai terlalu besar memicu osilasi berulang di sepanjang lorong.',
    guideKiDesc:
      'Mengakumulasi error dari waktu ke waktu untuk mengoreksi penyimpangan menetap (misalnya akibat bias/drift motor atau belokan panjang).',
    guideKdDesc:
      'Bertindak sebagai peredam (damper) berdasarkan kecepatan pendekatan ke dinding sehingga mengurangi overshoot pada tikungan.',
    guideLidarTitle: 'Cara Kerja LiDAR 180°',
    guideLidarDesc:
      '61 sinar dipancarkan dari -90° (kiri) hingga +90° (kanan). Sinar samping (45° dan 90°) menghitung jarak tegak lurus serta kemiringan dinding, sedangkan kerucut depan (-21° hingga +21°) memperlambat robot dan memicu belokan aman di sudut 90° atau lorong buntu.',
    guideMotorTitle: 'Mixer Motor Diferensial',
    guideMotorDesc:
      'Keluaran PID mengatur selisih kecepatan roda kiri dan kanan di sekitar Kecepatan Dasar sehingga robot berbelok mulus mengikuti kontur dinding.',
    speedSlow: 'Pelan',
    speedMedium: 'Normal',
    speedFast: 'Cepat',
    on: 'Aktif',
    off: 'Mati',
  },
  en: {
    appName: 'PID Maze - Bean Robotics Lab',
    navArena: 'Maze Arena',
    navChart: 'Error Chart',
    navGuide: 'PID Math',
    play: 'Start',
    pause: 'Pause',
    step: 'Step',
    reset: 'Reset',
    perturb: 'Perturb Robot',
    simSpeed: 'Simulation Speed',
    playbackSection: 'Simulation Controls',
    pidSection: 'PID Gain Tuning',
    pidPresetsLabel: 'Behavior Presets',
    kpName: 'Kp · Proportional',
    kpHint: 'Immediate steering response proportional to current distance error',
    kiName: 'Ki · Integral',
    kiHint: 'Eliminates persistent steady-state offset over time',
    kdName: 'Kd · Derivative',
    kdHint: 'Damps oscillation by reacting to the rate of error change',
    pidTermsLabel: 'PID Signal Breakdown',
    motorSection: 'Motor & Wall Target Controls',
    followSideLabel: 'Reference Wall',
    leftWall: 'Left Wall',
    rightWall: 'Right Wall',
    setpointLabel: 'Target Wall Distance (Setpoint)',
    baseSpeedLabel: 'Base Motor Speed',
    maxSpeedLabel: 'Max Speed Cap',
    motorTrimLabel: 'Motor Drift Bias',
    sensorNoiseLabel: 'LiDAR Sensor Noise',
    leftMotor: 'Left Motor',
    rightMotor: 'Right Motor',
    steeringStraight: 'Tracking Straight',
    steeringLeft: 'Steering Left',
    steeringRight: 'Steering Right',
    mazePresetLabel: 'Maze',
    presetGroupDefault: 'Built-in Presets',
    presetGroupCustom: 'Saved Custom Mazes',
    customNamePlaceholder: 'Custom maze name...',
    saveCustomMaze: 'Save Maze',
    savedNotice: 'Saved',
    deleteCustomMaze: 'Delete Custom',
    modeSimulate: 'Simulate',
    modeEdit: 'Wall Editor',
    toolDraw: 'Draw Wall',
    toolErase: 'Erase Wall',
    toolSpawn: 'Set Spawn',
    rotateSpawn: 'Rotate +45°',
    clearInterior: 'Clear Interior',
    restorePreset: 'Restore Maze',
    layerLidar: '180° LiDAR',
    layerTrail: 'Path Trail',
    layerVectors: 'Wall Vector',
    editorHint: 'Click and drag across the grid to draw or erase wall blocks (outer perimeter stays locked).',
    spawnHint: 'Click any open corridor cell to relocate the robot starting pose.',
    lidarReadout: '180° LiDAR Scanner (61 beams)',
    wallDistLabel: 'Wall Dist',
    frontClearanceLabel: 'Front Clear',
    simTimeLabel: 'Sim Time',
    chartTitle: 'Real-Time Error Oscilloscope e(t)',
    chartSubtitle: 'Setpoint minus LiDAR measured wall distance (15s rolling window)',
    currentError: 'Current Error',
    maeError: 'Mean |Error|',
    peakError: 'Peak |Error|',
    controlStatus: 'Control State',
    statusIdle: 'Ready to Run',
    statusNominal: 'Tracking Nominal',
    statusOscillating: 'Oscillating',
    statusCornering: 'Corner Maneuver',
    statusCollided: 'Wall Contact',
    channelError: 'Error e(t)',
    channelP: 'P Term',
    channelI: 'I Term',
    channelD: 'D Term',
    clearChart: 'Clear Graph',
    noChartData: 'Press Start to record real-time error waveforms.',
    guideTitle: 'PID Control & 180° LiDAR Reference',
    guideClose: 'Close',
    guideEquationLabel: 'Discrete-Time PID Control Law',
    guideIntro:
      'Error e(t) is computed as the Setpoint target distance minus the perpendicular wall distance measured by the 180° LiDAR side rays.',
    guideKpDesc:
      'Raising Kp speeds up correction toward the target line, but excessive gain causes sustained oscillation down corridors.',
    guideKiDesc:
      'Integrates accumulated error over time to eliminate steady-state drift (such as motor trim bias or sustained curves).',
    guideKdDesc:
      'Acts as a virtual damper against approach velocity, reducing overshoot and stabilizing corner transitions.',
    guideLidarTitle: '180° LiDAR Geometry',
    guideLidarDesc:
      '61 rays sweep from -90° (left) to +90° (right). Side beams (45° and 90°) estimate perpendicular distance and wall angle, while the front cone (-21° to +21°) throttles speed and guides safe turns at 90° corners and dead ends.',
    guideMotorTitle: 'Differential Drive Mixer',
    guideMotorDesc:
      'The PID output modulates left and right wheel velocities symmetrically around Base Speed for smooth wall-following steering.',
    speedSlow: 'Slow',
    speedMedium: 'Normal',
    speedFast: 'Fast',
    on: 'On',
    off: 'Off',
  },
};
