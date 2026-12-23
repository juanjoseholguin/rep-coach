/** Copies text and says whether it worked: browsers refuse without permission or outside https. */
export const copy = (text: string) => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => true, () => false)
