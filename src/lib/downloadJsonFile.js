/**
 * Trigger a JSON file download in the browser with a valid UTF-8 payload.
 */
export function downloadJsonFile(filename, data) {
  const json = JSON.stringify(
    data,
    (_key, value) => (value === undefined ? null : value),
    2
  );

  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return json;
}
