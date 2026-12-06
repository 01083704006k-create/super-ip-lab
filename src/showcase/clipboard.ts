export async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const text = document.createElement('textarea');
    text.value = value;
    text.style.position = 'fixed';
    text.style.opacity = '0';
    document.body.appendChild(text);
    text.select();
    try {
      if (!document.execCommand('copy')) throw new Error('浏览器未能复制文本');
    } finally {
      text.remove();
    }
  }
}
