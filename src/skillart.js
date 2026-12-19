/* Backdrop for the skill viewport. Cache the static artwork across node selections. */
var originalInkTree = trInkTreeSVG;
var skillLandscape;
trInkTreeSVG = function () {
  if (skillLandscape) return skillLandscape;
  var ridges = '';
  for (var layer = 0; layer < 3; layer++) {
    var points = 'M0 430';
    for (var x = 0; x <= 390; x += 3) {
      var horizon = 188 + layer * 55 + 90 * Math.sin(Math.PI * x / 390);
      var jagged = 17 * Math.cos(x * .063 + layer * 4) + 6 * Math.sin(x * .29 + layer) + 3 * Math.cos(x * 3);
      points += ' L' + x + ' ' + Math.round(horizon + jagged);
    }
    ridges += '<path fill="currentColor" opacity="' + [.12,.22,.38][layer] + '" d="' + points + ' L390 430Z"/>';
  }
  var flecks = '';
  for (var i = 1; i <= 42; i++) {
    flecks += '<ellipse transform="translate(' + ((i * 83) % 387) + ' ' + ((i * i * 19) % 397) +
      ') rotate(-38)" rx="' + (i % 4 === 1 ? 2.8 : 1.1) + '" ry=".75"/>';
  }
  skillLandscape = '<svg class="skill-horizon" viewBox="0 0 390 430" preserveAspectRatio="none" aria-hidden="true">' +
    ridges + '</svg><i class="skill-moon"></i>' + originalInkTree() +
    '<svg class="skill-dust" viewBox="0 0 390 430" preserveAspectRatio="none" aria-hidden="true">' + flecks + '</svg>';
  return skillLandscape;
};

// Combine the three discovery actions so short screens retain room for the map.
var skillTrainingView = skillsTab;
skillsTab = function () {
  var html = skillTrainingView.apply(this, arguments);
  if (TR.lib || !html.includes('id="story154"') || !html.includes('id="invent160"') || !html.includes('data-sage154')) return html;
  return html.replace(/<button class="lib-open" data-sage154>[^<]*<\/button>/, '')
    .replace(/<div style="[^"]*"><button [^>]+id="story154"[^>]*>[^<]*<\/button><button [^>]+id="invent160"[^>]*>[^<]*<\/button><\/div>/,
      '<div class="skill-paths"><button id="story154">Story trials</button><button data-sage154>Sage paths</button><button id="invent160">Invent jutsu</button></div>');
};
