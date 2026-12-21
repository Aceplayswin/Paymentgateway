export const QR_SIZE = 25;

function isQrModuleFilled(x, y) {
  const finders = [
    [0, 0],
    [QR_SIZE - 7, 0],
    [0, QR_SIZE - 7],
  ];

  for (const [left, top] of finders) {
    const dx = x - left;
    const dy = y - top;
    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
      return ring === 3 || ring <= 1;
    }
  }

  return ((x * 7 + y * 13 + x * y * 3 + ((x * x) ^ (y * 5))) % 11) % 2 === 0;
}

/* Decorative QR pattern. It does not encode a payment. */
export const QR_PATH = Array.from({ length: QR_SIZE * QR_SIZE }, (_, index) => {
  const x = index % QR_SIZE;
  const y = Math.floor(index / QR_SIZE);
  return isQrModuleFilled(x, y) ? `M${x} ${y}h1v1h-1z` : "";
}).join("");
