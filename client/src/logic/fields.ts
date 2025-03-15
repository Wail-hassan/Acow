const ID_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

function generateRandomId(): string {
  return Array(10)
    .fill(null)
    .map(() => ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)])
    .join('');
}

export {generateRandomId};