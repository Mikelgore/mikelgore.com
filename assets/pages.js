// Infographics run in a sandboxed frame and report their own height.
addEventListener('message', function (e) {
  var h = e.data && Number(e.data.infographic);
  if (!h) return;
  document.querySelectorAll('.info iframe').forEach(function (f) {
    if (f.contentWindow === e.source) f.style.height = Math.min(Math.max(h, 300), 12000) + 'px';
  });
});
