import { LabourCategory, LanguageCode } from '../types';

export const DEFAULT_LABOUR_CATEGORIES: LabourCategory[] = [
  { id: 'mason-raj-mistri', slug: 'mason-raj-mistri', name: 'Mason (Raj Mistri)', nameUr: 'راج مستری', namePs: 'معمار (راج مستري)', isActive: true, sortOrder: 1 },
  { id: 'construction-labour', slug: 'construction-labour', name: 'Construction Labour', nameUr: 'تعمیراتی مزدور', namePs: 'د ودانۍ مزدور', isActive: true, sortOrder: 2 },
  { id: 'electrician', slug: 'electrician', name: 'Electrician', nameUr: 'الیکٹریشن', namePs: 'برېښنا کار', isActive: true, sortOrder: 3 },
  { id: 'plumber', slug: 'plumber', name: 'Plumber', nameUr: 'پلمبر', namePs: 'نل جوړوونکی', isActive: true, sortOrder: 4 },
  { id: 'carpenter', slug: 'carpenter', name: 'Carpenter', nameUr: 'بڑھئی', namePs: 'ترکاڼ', isActive: true, sortOrder: 5 },
  { id: 'painter', slug: 'painter', name: 'Painter', nameUr: 'پینٹر', namePs: 'رنګمال', isActive: true, sortOrder: 6 },
  { id: 'welder', slug: 'welder', name: 'Welder', nameUr: 'ویلڈر', namePs: 'ویلډر', isActive: true, sortOrder: 7 },
  { id: 'tile-fixer', slug: 'tile-fixer', name: 'Tile Fixer', nameUr: 'ٹائل فکسر', namePs: 'ټایل لګوونکی', isActive: true, sortOrder: 8 },
  { id: 'steel-fixer', slug: 'steel-fixer', name: 'Steel Fixer', nameUr: 'سٹیل فکسر', namePs: 'سریا بند', isActive: true, sortOrder: 9 },
  { id: 'shuttering-worker', slug: 'shuttering-worker', name: 'Shuttering Worker', nameUr: 'شٹرنگ ورکر', namePs: 'شټرنګ کار', isActive: true, sortOrder: 10 },
  { id: 'helper', slug: 'helper', name: 'Helper', nameUr: 'ہیلپر', namePs: 'مرستندوی (هیلپر)', isActive: true, sortOrder: 11 },
  { id: 'driver', slug: 'driver', name: 'Driver', nameUr: 'ڈرائیور', namePs: 'موټر چلوونکی', isActive: true, sortOrder: 12 },
  { id: 'cleaner', slug: 'cleaner', name: 'Cleaner', nameUr: 'کلینر / صفائی کار', namePs: 'پاکوونکی', isActive: true, sortOrder: 13 },
  { id: 'gardener', slug: 'gardener', name: 'Gardener', nameUr: 'مالی', namePs: 'باغوان', isActive: true, sortOrder: 14 },
  { id: 'loading-unloading-labour', slug: 'loading-unloading-labour', name: 'Loading and Unloading Labour', nameUr: 'لوڈنگ و ان لوڈنگ مزدور', namePs: 'بار وړونکی مزدور', isActive: true, sortOrder: 15 },
  { id: 'agricultural-labour', slug: 'agricultural-labour', name: 'Agricultural Labour', nameUr: 'زرعی مزدور', namePs: 'کرنیز مزدور', isActive: true, sortOrder: 16 },
  { id: 'housekeeping', slug: 'housekeeping', name: 'Housekeeping', nameUr: 'ہاؤس کیپنگ', namePs: 'د کور پاکوالی', isActive: true, sortOrder: 17 },
  { id: 'other-workers', slug: 'other-workers', name: 'Other Skilled and Unskilled Workers', nameUr: 'دیگر ہنرمند و غیر ہنرمند افراد', namePs: 'نور ماهر او غیر ماهر کارګران', isActive: true, sortOrder: 18 },
];

export function getCategoryLabel(categoryName: string, lang: LanguageCode, categories: LabourCategory[]): string {
  const match = categories.find(
    (c) => c.name.toLowerCase() === categoryName.toLowerCase() || c.slug === categoryName
  );
  if (!match) return categoryName;
  if (lang === 'ur') return match.nameUr;
  if (lang === 'ps') return match.namePs;
  return match.name;
}
