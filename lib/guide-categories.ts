export const guideCategories = [
  {title: 'Weekend guides', value: 'weekly'},
  {title: 'Free things to do', value: 'freebies'},
  {title: 'Deals & savings', value: 'deals'},
  {title: 'Pop-ups', value: 'pop-ups'},
  {title: 'Local guides', value: 'local'},
  {title: 'Seasonal guides', value: 'seasonal'},
] as const

export function guideCategoryLabel(value?: string) {
  return guideCategories.find((category) => category.value === value)?.title || 'Toronto guide'
}
