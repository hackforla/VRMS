export const isWordInArrayInString = (arr: string[], str: string): string[] | false => {
  const words = str.split(' ');
  const foundWords: string[] = [];
  for (const word of words) {
    if (arr.includes(word)) {
      foundWords.push(word);
    }
  }
  if (foundWords.length > 0) {
    return foundWords;
  }
  return false;
};
