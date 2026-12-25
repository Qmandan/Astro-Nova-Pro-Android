// R63: export policy independent of DOM. Serializer is a platform port.
function chartExportSpec(mode, modes) {
  return {namespace:'http://www.w3.org/2000/svg',width:'1200px',height:'1200px',maxHeight:'none',mime:'image/svg+xml',filename:'AstroNova-'+modes[mode===4?3:mode]+'.svg'};
}
function chartExportPayload(svgMarkup,spec) {
  return {content:svgMarkup,mime:spec.mime,filename:spec.filename};
}
function prepareChartExport(mode,modes,serialize) {
  const spec=chartExportSpec(mode,modes);
  const markup=serialize(spec);
  return markup==null?null:chartExportPayload(markup,spec);
}
