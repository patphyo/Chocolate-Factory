# Chocolate Factory

Open index.html in a current browser with WebGL 2 and WebAssembly enabled. All generation, SVG processing and downloads run locally. To publish on GitHub Pages, place index.html at the root of your Pages publishing folder. No build or server is required for the supplied page.

## Make a set

1. Choose a shape and 1 to 24 chocolates. For a 3 by 5 layout, choose Rectangle, 15 slots and 5 columns. Incomplete rows are centred. Some shapes leave extra space.
2. Choose paper wrappers (37 mm centres, one removable printed liner per switch) or Compact (30.6 mm centres, switch sockets built into the box).
3. Choose Hearts, Plain or SVG. For best results use a simple filled silhouette on a transparent background under 2 MB. Convert text to paths. Artwork is traced at 1000 pixels on the longest side, simplified, centred and clipped to the lid margin. Reduce the scale if edges disappear. Inspect the preview before printing.
4. Drag to rotate, scroll to zoom and use the Chocolates toggle to inspect the seats. Check both parts against your print bed.
5. Download individual binary STLs or a ZIP. Print one box and lid and, in wrapper mode, one copy of the wrapper per slot. Keep millimetres and 100% scale. The lid prints exterior down. Artwork outlines are approximately 0.38 mm wide and 0.05 mm deep. Preview colours and chocolates are excluded from the STLs. Paint in your slicer and check the first layer, since shallow outlines may disappear in slicing.
6. Use existing chocolate keycaps and one MX switch per slot. Trim or fold the metal pins before fitting. Test a small set with your filament and switch before printing larger boxes. Fit and switch travel have not been physically verified.

## Edit the generator

In source, run npm ci then node build.cjs with a recent Node.js LTS release. The build creates Chocolate-Factory/index.html and NOTICES.txt. geometry.js contains the profiles, layout and engraving operations. app.js handles controls and file conversion. preview.js runs the Three.js scene. The binary assets hold the original switch mount, fluted liner and six preview chocolates. Third-party notices are included in the page and NOTICES.txt.

