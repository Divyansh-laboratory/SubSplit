// Robust Clipboard Utility with Fallback & Error Handling
export async function copyToClipboard(text, onSuccess, onFailure) {
  if (!text) {
    if (onFailure) onFailure(new Error('Nothing to copy'));
    return false;
  }
  try {
    if (navigator?.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      if (onSuccess) onSuccess();
      return true;
    }
    // Fallback using textarea execCommand
    const textArea = document.createElement('textarea');
    textArea.value = String(text);
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.setAttribute('readonly', '');
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    if (successful) {
      if (onSuccess) onSuccess();
      return true;
    }
    throw new Error('Clipboard permissions denied or unavailable in this browser');
  } catch (err) {
    console.warn('Clipboard copy failed:', err);
    if (onFailure) {
      onFailure(err);
    }
    return false;
  }
}
