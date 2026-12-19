import type { CommonMessages, Locale } from '../../../types/i18n';

export const commonMessages: Record<Locale, CommonMessages> = {
  en: {
    brandName: 'Forma Vector',
    nav: {
      home: 'Home',
      lookbook: 'Style Library',
      characterCreator: 'Character Creator',
      atelier: 'Style Customizer',
      fittingRoom: 'Fitting Room',
      photoToVector: 'Photo to Vector',
      specsCore: 'Specs & Core',
      dossier: 'Constraints',
      coreLab: 'Vector Core',
    },
    actions: {
      openCharacterCreator: 'New Character',
      dismissTip: 'Dismiss tip',
      restoreTips: 'Restore Platform Tips',
      toggleLanguage: 'Switch to Chinese',
      copy: 'Copy',
      copied: 'Copied',
      undo: 'Undo',
      redo: 'Redo',
    },
    footer: {
      tagline: 'Multi-Style Vector Character System · Couture Pattern-Block Try-On',
      coreLabLink: 'Vector Core Architecture',
    },
  },
  zh: {
    brandName: 'Forma Vector',
    nav: {
      home: '首页',
      lookbook: '风格库',
      characterCreator: '角色创作台',
      atelier: '多风格定制',
      fittingRoom: '时装试衣',
      photoToVector: '图转矢量',
      specsCore: '规范核心',
      dossier: '约束档案',
      coreLab: '矢量核心',
    },
    actions: {
      openCharacterCreator: '新建角色',
      dismissTip: '关闭提示',
      restoreTips: '恢复平台提示',
      toggleLanguage: 'Switch to English',
      copy: '复制',
      copied: '已复制',
      undo: '撤销',
      redo: '重做',
    },
    footer: {
      tagline: '多画风矢量角色平台 · 参数化高定试衣引擎',
      coreLabLink: '矢量核心与架构沉淀',
    },
  },
};
