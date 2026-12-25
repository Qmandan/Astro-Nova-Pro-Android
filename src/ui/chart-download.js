// Browser-only download adapter; the engine never accesses DOM or URL APIs.
function downloadChartPayload(payload) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([payload.content], {type:payload.mime}));
  a.href = url;
  a.download = payload.filename;
  try { a.click(); } finally { setTimeout(() => URL.revokeObjectURL(url),1500); }
}
