export type TaxpayerType = 'ip' | 'ooo-usn' | 'ooo-nds';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Сводка', icon: '📊', path: '/' },
  { id: 'ip', label: 'ИП', icon: '👤', path: '/ip' },
  { id: 'ooo-usn', label: 'ООО УСН', icon: '🏢', path: '/ooo-usn' },
  { id: 'ooo-nds', label: 'ООО с НДС', icon: '🏭', path: '/ooo-nds' },
  { id: 'contributions', label: 'Взносы', icon: '💰', path: '/contributions' },
  { id: 'assistant', label: 'AI Помощник', icon: '🤖', path: '/assistant' },
  { id: 'export', label: 'Экспорт', icon: '📄', path: '/export' },
  { id: 'settings', label: 'Настройки', icon: '⚙️', path: '/settings' },
];
