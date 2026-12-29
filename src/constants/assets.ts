export const ASSETS = {
  heroKolkataNoir: '/src/assets/images/hero_kolkata_noir_1798550679410.jpg',
  detectiveSanket: '/assets/aistudio/InShot_20261001_072804949_98ce0eca.png',
  suspectMaleRef: '/src/assets/images/detective_aritra_sen_1798550680857.jpg',
  sceneHowrah: '/src/assets/images/scene_howrah_train_1798550681089.jpg',
  sceneStudy: '/src/assets/images/scene_zamindar_study_1798550682312.jpg',
  sceneGhat: '/src/assets/images/scene_hooghly_ghat_1798550682924.jpg',
  portraitWoman: '/src/assets/images/portrait_bengali_suspect_1798550684237.jpg',
} as const;

export const CAST_PORTRAITS = {
  maleSenior: '/src/assets/images/cast_bengali_senior_man_1798553998494.jpg',
  maleStern: '/src/assets/images/cast_bengali_stern_businessman_1798553999973.jpg',
  maleWorking: '/src/assets/images/cast_bengali_working_man_1798553999793.jpg',
  maleYoung: '/src/assets/images/detective_aritra_sen_1798550680857.jpg',
  femaleMature: '/src/assets/images/cast_bengali_mature_woman_1798554000898.jpg',
  femaleYoung: '/src/assets/images/cast_bengali_young_woman_1798554001065.jpg',
  femaleElderly: '/src/assets/images/cast_bengali_elderly_woman_1798554001697.jpg',
  femaleNoir: '/src/assets/images/portrait_bengali_suspect_1798550684237.jpg',
} as const;

export type CastPortraitKey = keyof typeof CAST_PORTRAITS;
export type SceneBackdropKey = keyof typeof ASSETS;
